/**
 * Procedurally generated, original pixel art. Everything is drawn with integer pixel runs
 * so it stays crisp when scaled with nearest-neighbour filtering.
 */
import { createRng, randRange } from '../rng';
import { PLAYER_SPRITE_H, PLAYER_SPRITE_W, SPRITE_META, type SpriteId } from '../spriteMeta';
import { ctx2d, disc, hline, makeCanvas, mix, pixelText, rect, type Ctx2D } from './canvas';

export interface Emitter {
  x: number;
  y: number;
  r: number;
  color: string;
}

export interface SpriteArt {
  canvas: HTMLCanvasElement;
  /** Pre-tinted copies for distance fog (25%, 50%, 75%). */
  fogged: HTMLCanvasElement[];
  w: number;
  h: number;
  emitters: Emitter[];
}

interface CarColors {
  body: string;
  bodyHi: string;
  bodyShade: string;
  glass: string;
  glassHi: string;
  tail: string;
  tailHi: string;
  tailDim: string;
  chrome: string;
  trim: string;
  tire: string;
  plate: string;
}

interface CarShape {
  w: number;
  h: number;
  roofTop: number;
  roofHalf: number;
  glassBottom: number;
  glassHalfTop: number;
  glassHalfBottom: number;
  tailTop: number;
  tailBottom: number;
  bodyHalf: number;
  bumperBottom: number;
  tireTop: number;
  tireBottom: number;
  tireInner: number;
  tailLen: number;
  quadExhaust: boolean;
  lightBar: boolean;
  thirdBrake: boolean;
}

const PLAYER_SHAPE: CarShape = {
  w: PLAYER_SPRITE_W,
  h: PLAYER_SPRITE_H,
  roofTop: 1,
  roofHalf: 24,
  glassBottom: 16,
  glassHalfTop: 21,
  glassHalfBottom: 31,
  tailTop: 21,
  tailBottom: 27,
  bodyHalf: 53,
  bumperBottom: 37,
  tireTop: 33,
  tireBottom: 45,
  tireInner: 39,
  tailLen: 22,
  quadExhaust: true,
  lightBar: false,
  thirdBrake: true,
};

export const PLAYER_COLORS = (rim: string): CarColors => ({
  body: '#15141e',
  bodyHi: rim,
  bodyShade: '#09090f',
  glass: '#0a0c18',
  glassHi: '#3c4270',
  tail: '#b0142e',
  tailHi: '#ff4d63',
  tailDim: '#5a0a18',
  chrome: '#cfd4e6',
  trim: '#07070b',
  tire: '#101014',
  plate: '#d9dce6',
});

/** Draws a car seen from behind (chase view). lean: -1 left turn, 0 straight, 1 right turn. */
function drawRearCar(ctx: Ctx2D, s: CarShape, c: CarColors, lean: number, brake: boolean, frame: number): Emitter[] {
  const cx = Math.floor(s.w / 2);
  const shiftAt = (y: number) => (y >= s.tailTop ? 0 : Math.round((lean * 4 * (s.tailTop - y)) / (s.tailTop - s.roofTop)));
  const row = (y: number, half: number, color: string) => {
    const sh = shiftAt(y);
    hline(ctx, cx - half + sh, cx + half - 1 + sh, y, color);
  };

  // Soft ground shadow.
  ctx.globalAlpha = 0.5;
  for (let y = s.tireBottom - 2; y < s.h; y++) {
    const t = (y - (s.tireBottom - 2)) / (s.h - (s.tireBottom - 2));
    row(y, Math.round((s.bodyHalf + 3) * Math.sqrt(1 - t * t * 0.9)), '#000000');
  }
  ctx.globalAlpha = 1;

  // Tires (behind the bumper), with animated tread.
  for (let y = s.tireTop; y <= s.tireBottom; y++) {
    const tread = (y + frame) % 3 === 0 ? '#2b2a33' : c.tire;
    hline(ctx, cx - s.bodyHalf + 2, cx - s.tireInner, y, tread);
    hline(ctx, cx + s.tireInner - 1, cx + s.bodyHalf - 3, y, tread);
    if (y > s.bumperBottom) {
      hline(ctx, cx - s.tireInner + 1, cx + s.tireInner - 2, y, y === s.bumperBottom + 1 ? c.trim : 'rgba(0,0,0,0)');
    }
  }

  // Roof.
  for (let y = s.roofTop; y < s.roofTop + 3; y++) {
    const i = y - s.roofTop;
    row(y, s.roofHalf - (i === 0 ? 3 : i === 1 ? 1 : 0), i === 0 ? c.bodyHi : c.body);
  }

  // Rear window with C-pillars and reflections.
  const gTop = s.roofTop + 3;
  const gRows = s.glassBottom - gTop;
  for (let y = gTop; y < s.glassBottom; y++) {
    const t = (y - gTop) / Math.max(1, gRows - 1);
    const half = Math.round(s.glassHalfTop + (s.glassHalfBottom - s.glassHalfTop) * t);
    const sh = shiftAt(y);
    row(y, half + 3, c.body);
    hline(ctx, cx - half + sh - 3, cx - half + sh - 3, y, c.bodyHi);
    hline(ctx, cx + half + sh + 2, cx + half + sh + 2, y, c.bodyHi);
    hline(ctx, cx - half + sh, cx + half - 1 + sh, y, mix(c.glass, c.glassHi, 0.15 + 0.2 * (1 - t)));
    const streak = cx - half + sh + 5 + Math.round((y - gTop) * 1.4);
    hline(ctx, streak, streak + 4, y, c.glassHi);
    hline(ctx, streak + 9, streak + 10, y, mix(c.glass, c.glassHi, 0.6));
  }
  if (s.thirdBrake) row(gTop, 7, brake ? c.tailHi : c.tailDim);

  // Mirrors.
  for (let y = s.glassBottom - 4; y < s.glassBottom - 1; y++) {
    const sh = shiftAt(y);
    const o = s.glassHalfBottom + 3;
    hline(ctx, cx - o - 6 + sh, cx - o + sh, y, y === s.glassBottom - 4 ? c.bodyHi : c.body);
    hline(ctx, cx + o - 1 + sh, cx + o + 5 + sh, y, y === s.glassBottom - 4 ? c.bodyHi : c.body);
  }

  // Trunk deck.
  for (let y = s.glassBottom; y < s.tailTop; y++) {
    const t = (y - s.glassBottom) / Math.max(1, s.tailTop - s.glassBottom);
    const half = Math.round(s.glassHalfBottom + 6 + (s.bodyHalf - 1 - (s.glassHalfBottom + 6)) * t);
    const color = y === s.glassBottom ? c.bodyHi : y === s.tailTop - 1 ? c.bodyShade : c.body;
    row(y, half, color);
    const sh = shiftAt(y);
    hline(ctx, cx - half + sh, cx - half + sh, y, c.bodyHi);
    hline(ctx, cx + half - 1 + sh, cx + half - 1 + sh, y, c.bodyHi);
  }

  // Tail-light band.
  const lit = brake ? c.tailHi : c.tail;
  for (let y = s.tailTop; y < s.tailBottom; y++) {
    const i = y - s.tailTop;
    row(y, s.bodyHalf, c.body);
    hline(ctx, cx - s.bodyHalf, cx - s.bodyHalf, y, c.bodyHi);
    hline(ctx, cx + s.bodyHalf - 1, cx + s.bodyHalf - 1, y, c.bodyHi);
    if (i === 0 || i === s.tailBottom - s.tailTop - 1) continue;
    const inner = s.bodyHalf - s.tailLen + i * 2;
    const color = i === 2 ? (brake ? '#ffd0d6' : c.tailHi) : i === 1 ? lit : brake ? c.tailHi : c.tail;
    hline(ctx, cx - s.bodyHalf + 1, cx - inner, y, color);
    hline(ctx, cx + inner - 1, cx + s.bodyHalf - 2, y, color);
    if (s.lightBar && i === 2) hline(ctx, cx - inner + 1, cx + inner - 2, y, brake ? c.tailHi : c.tailDim);
  }
  // Chrome trunk strip between the lights.
  const stripInner = s.bodyHalf - s.tailLen + 6;
  row(s.tailBottom - 1, stripInner, c.chrome);

  // Bumper.
  for (let y = s.tailBottom; y < s.bumperBottom; y++) {
    const i = y - s.tailBottom;
    const half = i < 2 ? s.bodyHalf + 1 : s.bodyHalf - Math.max(0, i - 6);
    row(y, half, i > 5 ? c.bodyShade : c.body);
    hline(ctx, cx - half, cx - half, y, c.bodyHi);
    hline(ctx, cx + half - 1, cx + half - 1, y, c.bodyHi);
  }
  // License plate (blank, no text).
  rect(ctx, cx - 13, s.tailBottom + 1, 26, 6, c.trim);
  rect(ctx, cx - 12, s.tailBottom + 2, 24, 4, c.plate);
  hline(ctx, cx - 9, cx + 8, s.tailBottom + 4, mix(c.plate, '#3a3f66', 0.4));
  // Reflectors.
  hline(ctx, cx - s.bodyHalf + 4, cx - s.bodyHalf + 8, s.tailBottom + 4, c.tailDim);
  hline(ctx, cx + s.bodyHalf - 9, cx + s.bodyHalf - 5, s.tailBottom + 4, c.tailDim);
  // Diffuser + exhausts.
  for (let y = s.bumperBottom - 3; y < s.bumperBottom; y++) row(y, s.bodyHalf - 8, c.trim);
  const pipes = s.quadExhaust ? [-s.bodyHalf + 12, -s.bodyHalf + 19, s.bodyHalf - 24, s.bodyHalf - 17] : [-s.bodyHalf + 14, s.bodyHalf - 19];
  for (const px of pipes) {
    rect(ctx, cx + px, s.bumperBottom - 3, 5, 3, c.chrome);
    rect(ctx, cx + px + 1, s.bumperBottom - 2, 3, 1, '#16141c');
  }

  const ty = s.tailTop + 2;
  const r = brake ? 9 : 6;
  return [
    { x: cx - s.bodyHalf + s.tailLen / 2, y: ty, r, color: brake ? '#ff3048' : '#d8203c' },
    { x: cx + s.bodyHalf - s.tailLen / 2, y: ty, r, color: brake ? '#ff3048' : '#d8203c' },
  ];
}

const TRAFFIC: Record<string, { shape: Partial<CarShape>; colors: Partial<CarColors> }> = {
  car_sedan_white: {
    shape: { w: 100, h: 46, roofTop: 2, roofHalf: 20, glassBottom: 15, glassHalfTop: 18, glassHalfBottom: 27, tailTop: 19, tailBottom: 24, bodyHalf: 46, bumperBottom: 33, tireTop: 30, tireBottom: 41, tireInner: 33, tailLen: 14 },
    colors: { body: '#d8d4e4', bodyHi: '#ffffff', bodyShade: '#9e9ab2' },
  },
  car_sedan_red: {
    shape: { w: 100, h: 46, roofTop: 2, roofHalf: 20, glassBottom: 15, glassHalfTop: 18, glassHalfBottom: 27, tailTop: 19, tailBottom: 24, bodyHalf: 46, bumperBottom: 33, tireTop: 30, tireBottom: 41, tireInner: 33, tailLen: 14 },
    colors: { body: '#9c2238', bodyHi: '#e86a7c', bodyShade: '#651425' },
  },
  car_hatch_teal: {
    shape: { w: 96, h: 48, roofTop: 2, roofHalf: 26, glassBottom: 19, glassHalfTop: 24, glassHalfBottom: 30, tailTop: 21, tailBottom: 27, bodyHalf: 44, bumperBottom: 36, tireTop: 33, tireBottom: 43, tireInner: 31, tailLen: 10, quadExhaust: false },
    colors: { body: '#1f7884', bodyHi: '#66d4dc', bodyShade: '#124e58' },
  },
  car_van_silver: {
    shape: { w: 100, h: 60, roofTop: 1, roofHalf: 44, glassBottom: 22, glassHalfTop: 36, glassHalfBottom: 38, tailTop: 30, tailBottom: 38, bodyHalf: 47, bumperBottom: 47, tireTop: 44, tireBottom: 55, tireInner: 34, tailLen: 8, quadExhaust: false, lightBar: false },
    colors: { body: '#8d91a6', bodyHi: '#d3d7e8', bodyShade: '#5d6176' },
  },
  car_suv_blue: {
    shape: { w: 104, h: 54, roofTop: 1, roofHalf: 34, glassBottom: 18, glassHalfTop: 30, glassHalfBottom: 35, tailTop: 24, tailBottom: 31, bodyHalf: 49, bumperBottom: 41, tireTop: 38, tireBottom: 49, tireInner: 35, tailLen: 12, quadExhaust: false, lightBar: true },
    colors: { body: '#2a3e88', bodyHi: '#7590e6', bodyShade: '#1a275e' },
  },
};

function conifer(ctx: Ctx2D, w: number, h: number, seed: number, cedar: boolean): void {
  const rng = createRng(seed);
  const cx = Math.floor(w / 2);
  const base = cedar ? '#1c4442' : '#1f4a44';
  const dark = cedar ? '#122c2e' : '#13332f';
  const light = cedar ? '#2d6260' : '#2e6656';
  const rim = '#b9729a';
  rect(ctx, cx - 3, h - 14, 6, 14, '#3a2730');
  rect(ctx, cx - 3, h - 14, 2, 14, '#5a3a44');
  const tiers = cedar ? 7 : 5;
  const top = 3;
  const bottom = h - 10;
  for (let k = 0; k < tiers; k++) {
    const t0 = top + ((bottom - top) * k) / (tiers + 0.6);
    const th = ((bottom - top) / (tiers + 0.6)) * 1.9;
    const maxHalf = (w / 2 - 2) * (cedar ? 0.45 + 0.55 * ((k + 1) / tiers) : 0.35 + 0.65 * ((k + 1) / tiers));
    for (let r = 0; r < th; r++) {
      const y = Math.round(t0 + r);
      if (y >= bottom) break;
      const p = r / th;
      let half = Math.round(1 + (maxHalf - 1) * (cedar ? Math.pow(p, 0.8) : p));
      half += r % 3 === 2 ? 1 : 0;
      hline(ctx, cx - half, cx + half, y, base);
      hline(ctx, cx + Math.ceil(half * 0.25), cx + half, y, dark);
      if (half > 2) hline(ctx, cx - half, cx - half + 1, y, rim);
      if (r > th * 0.75) hline(ctx, cx - half, cx + half, y, r % 2 ? dark : base);
    }
  }
  for (let i = 0; i < w * 3; i++) {
    const x = Math.floor(rng() * w);
    const y = Math.floor(rng() * (bottom - 4)) + 4;
    const d = ctx.getImageData(x, y, 1, 1).data;
    if (d[3] > 0 && x < cx + 2) rect(ctx, x, y, 1, 1, light);
  }
}

function blossom(ctx: Ctx2D, w: number, h: number, seed: number): void {
  const rng = createRng(seed);
  const cx = Math.floor(w / 2);
  rect(ctx, cx - 3, h - 30, 6, 30, '#3a2630');
  rect(ctx, cx - 3, h - 30, 2, 30, '#5b3a46');
  for (let i = 0; i < 4; i++) {
    const dir = i % 2 ? 1 : -1;
    for (let s = 0; s < 14; s++) rect(ctx, cx + dir * s, h - 30 - s - i * 4, 2, 2, '#3a2630');
  }
  const colors = ['#b4518a', '#e27fae', '#f3a6c8', '#ffd1e3'];
  for (let layer = 0; layer < 4; layer++) {
    const n = 16 - layer * 2;
    for (let i = 0; i < n; i++) {
      const a = rng() * Math.PI * 2;
      const d = rng() * (w / 2 - 12);
      const x = cx + Math.cos(a) * d;
      const y = h * 0.4 + Math.sin(a) * d * 0.6 - layer * 2;
      disc(ctx, x, y, Math.round(randRange(rng, 7, 11) - layer * 1.5), colors[layer]);
    }
  }
  for (let i = 0; i < 40; i++) rect(ctx, rng() * w, h * 0.15 + rng() * h * 0.5, 1, 1, '#fff0f6');
}

function bush(ctx: Ctx2D, w: number, h: number): void {
  const blobs: Array<[number, number, number, string]> = [
    [10, 12, 8, '#163631'],
    [22, 10, 10, '#1d443d'],
    [32, 13, 7, '#163631'],
    [18, 8, 6, '#2a5d52'],
  ];
  for (const [x, y, r, c] of blobs) disc(ctx, x, y, r, c);
  rect(ctx, 0, h - 1, w, 1, '#0d211e');
  for (let i = 4; i < w - 4; i += 5) rect(ctx, i, 6 + (i % 3), 1, 1, '#b9729a');
}

function rock(ctx: Ctx2D, w: number, h: number): void {
  for (let y = 4; y < h; y++) {
    const half = Math.round((w / 2 - 2) * Math.min(1, (y - 2) / 8));
    hline(ctx, w / 2 - half, w / 2 + half, y, y < 8 ? '#6c6488' : y < 14 ? '#4f4868' : '#383350');
  }
  hline(ctx, w / 2 - 6, w / 2 + 2, 5, '#9c92c0');
}

function lamp(ctx: Ctx2D, w: number, h: number): Emitter[] {
  const cx = Math.floor(w / 2);
  rect(ctx, cx - 1, 10, 3, h - 14, '#2c2840');
  rect(ctx, cx - 1, 10, 1, h - 14, '#6d6690');
  rect(ctx, cx - 4, h - 6, 9, 6, '#24203a');
  rect(ctx, 2, 6, w - 4, 2, '#2c2840');
  rect(ctx, 1, 8, 6, 3, '#ffe6b0');
  rect(ctx, w - 7, 8, 6, 3, '#ffe6b0');
  rect(ctx, 1, 7, 6, 1, '#3a3552');
  rect(ctx, w - 7, 7, 6, 1, '#3a3552');
  return [
    { x: 4, y: 10, r: 10, color: '#ffcf7a' },
    { x: w - 4, y: 10, r: 10, color: '#ffcf7a' },
  ];
}

function railing(ctx: Ctx2D, w: number, h: number): void {
  for (let x = 0; x < w; x += 8) rect(ctx, x, 2, 2, h - 2, '#77729a');
  rect(ctx, 0, 2, w, 1, '#c4bfe0');
  rect(ctx, 0, 6, w, 1, '#8f8ab0');
  rect(ctx, 0, h - 1, w, 1, '#3d3858');
}

function sailboat(ctx: Ctx2D, w: number, h: number): Emitter[] {
  const mast = 18;
  rect(ctx, mast, 3, 1, h - 12, '#e8e2f0');
  for (let y = 6; y < h - 12; y++) {
    const t = (y - 6) / (h - 18);
    hline(ctx, mast - Math.round(14 * t), mast - 1, y, y % 6 === 0 ? '#e7c6d6' : '#f4eaf2');
    hline(ctx, mast + 1, mast + Math.round(9 * t), y, '#f7b6c4');
  }
  for (let y = h - 10; y < h - 4; y++) hline(ctx, 4 + (y - (h - 10)), w - 5 - (y - (h - 10)), y, y === h - 10 ? '#ffffff' : '#2a2f5c');
  rect(ctx, 14, h - 13, 10, 3, '#cfc8e0');
  return [
    { x: mast, y: 3, r: 4, color: '#ff4060' },
    { x: 19, y: h - 12, r: 5, color: '#ffd27a' },
  ];
}

function neonFrame(ctx: Ctx2D, x: number, y: number, w: number, h: number, color: string, inner: string): void {
  rect(ctx, x, y, w, 2, color);
  rect(ctx, x, y + h - 2, w, 2, color);
  rect(ctx, x, y, 2, h, color);
  rect(ctx, x + w - 2, y, 2, h, color);
  rect(ctx, x + 4, y + 4, w - 8, 1, inner);
  rect(ctx, x + 4, y + h - 5, w - 8, 1, inner);
}

function blit(ctx: Ctx2D, src: HTMLCanvasElement, cx: number, y: number): void {
  ctx.drawImage(src, Math.round(cx - src.width / 2), Math.round(y));
}

function billboard(ctx: Ctx2D, w: number, h: number, lines: [string, string], color: string, accent: string): Emitter[] {
  rect(ctx, 18, 50, 4, h - 50, '#24203a');
  rect(ctx, w - 22, 50, 4, h - 50, '#24203a');
  rect(ctx, 0, 0, w, 52, '#140f2c');
  neonFrame(ctx, 0, 0, w, 52, color, accent);
  blit(ctx, pixelText(lines[0], 16, '#fff2fb'), w / 2, 8);
  blit(ctx, pixelText(lines[0], 16, color), w / 2 + 1, 9);
  blit(ctx, pixelText(lines[0], 16, '#fff2fb'), w / 2, 8);
  blit(ctx, pixelText(lines[1], 9, accent), w / 2, 30);
  const em: Emitter[] = [];
  for (let x = 6; x < w; x += 20) {
    em.push({ x, y: 1, r: 6, color });
    em.push({ x, y: 51, r: 6, color });
  }
  em.push({ x: w / 2, y: 18, r: 18, color });
  return em;
}

function gate(ctx: Ctx2D, w: number, h: number, label: string, color: string, checker: boolean): Emitter[] {
  const postW = 12;
  for (const x of [0, w - postW]) {
    rect(ctx, x, 24, postW, h - 24, '#241f3a');
    rect(ctx, x + 2, 24, 2, h - 24, '#5c5488');
    rect(ctx, x + postW - 4, 30, 2, h - 40, color);
  }
  rect(ctx, 0, 0, w, 30, '#120e26');
  if (checker) {
    for (let x = 0; x < w; x += 6) for (let y = 0; y < 30; y += 6) if (((x + y) / 6) % 2 === 0) rect(ctx, x, y, 6, 6, '#2a2546');
  }
  neonFrame(ctx, 0, 0, w, 30, color, '#ffffff');
  const text = pixelText(label, 14, '#ffffff');
  rect(ctx, w / 2 - text.width / 2 - 6, 6, text.width + 12, 18, '#120e26');
  blit(ctx, pixelText(label, 14, color), w / 2 + 1, 7);
  blit(ctx, text, w / 2, 6);
  const em: Emitter[] = [];
  for (let x = 8; x < w; x += 24) {
    em.push({ x, y: 1, r: 8, color });
    em.push({ x, y: 29, r: 8, color });
  }
  em.push({ x: w / 2, y: 15, r: 26, color });
  return em;
}

function withFog(src: HTMLCanvasElement, fog: string): HTMLCanvasElement[] {
  return [0.3, 0.55, 0.78].map((amount) => {
    const c = makeCanvas(src.width, src.height);
    const ctx = ctx2d(c);
    ctx.drawImage(src, 0, 0);
    ctx.globalCompositeOperation = 'source-atop';
    ctx.globalAlpha = amount;
    ctx.fillStyle = fog;
    ctx.fillRect(0, 0, c.width, c.height);
    return c;
  });
}

export interface SpriteBank {
  sprites: Record<SpriteId, SpriteArt>;
  /** [lean -1|0|1][brake 0|1][tire frame 0..2] */
  player: SpriteArt[][][];
}

export interface ArtOptions {
  fog: string;
  carRim: string;
  gateLabels: { start: string; milestone: string; finish: string };
}

/** Generates every sprite for a stage. Runs once per stage load. */
export function buildSprites(opts: ArtOptions): SpriteBank {
  const make = (id: SpriteId, draw: (ctx: Ctx2D, w: number, h: number) => Emitter[] | void): SpriteArt => {
    const { w, h } = SPRITE_META[id];
    const canvas = makeCanvas(w, h);
    const emitters = draw(ctx2d(canvas), w, h) || [];
    return { canvas, fogged: withFog(canvas, opts.fog), w, h, emitters };
  };

  const traffic = (id: SpriteId) =>
    make(id, (ctx) => {
      const def = TRAFFIC[id];
      const shape = { ...PLAYER_SHAPE, quadExhaust: false, thirdBrake: false, ...def.shape } as CarShape;
      const colors = { ...PLAYER_COLORS('#ffffff'), glass: '#141a30', glassHi: '#56609a', ...def.colors } as CarColors;
      return drawRearCar(ctx, shape, colors, 0, false, 0);
    });

  const sprites: Record<SpriteId, SpriteArt> = {
    conifer: make('conifer', (ctx, w, h) => conifer(ctx, w, h, 5, false)),
    cedar: make('cedar', (ctx, w, h) => conifer(ctx, w, h, 9, true)),
    blossom: make('blossom', (ctx, w, h) => blossom(ctx, w, h, 13)),
    bush: make('bush', bush),
    rock: make('rock', rock),
    lamp: make('lamp', lamp),
    railing: make('railing', railing),
    sailboat: make('sailboat', sailboat),
    billboard_welcome: make('billboard_welcome', (ctx, w, h) => billboard(ctx, w, h, ['VANCOUVER', 'BRITISH COLUMBIA'], '#ff4fa3', '#4ff0ff')),
    billboard_title: make('billboard_title', (ctx, w, h) => billboard(ctx, w, h, ['THE ROAD', 'SO FAR'], '#4ff0ff', '#ffd24f')),
    gate_start: make('gate_start', (ctx, w, h) => gate(ctx, w, h, opts.gateLabels.start, '#4ff0ff', false)),
    gate_milestone: make('gate_milestone', (ctx, w, h) => gate(ctx, w, h, opts.gateLabels.milestone, '#ffd24f', false)),
    gate_finish: make('gate_finish', (ctx, w, h) => gate(ctx, w, h, opts.gateLabels.finish, '#ff4fa3', true)),
    car_sedan_white: traffic('car_sedan_white'),
    car_sedan_red: traffic('car_sedan_red'),
    car_hatch_teal: traffic('car_hatch_teal'),
    car_van_silver: traffic('car_van_silver'),
    car_suv_blue: traffic('car_suv_blue'),
  };

  const colors = PLAYER_COLORS(opts.carRim);
  const player = [-1, 0, 1].map((lean) =>
    [false, true].map((brake) =>
      [0, 1, 2].map((frame) => {
        const canvas = makeCanvas(PLAYER_SHAPE.w, PLAYER_SHAPE.h);
        const emitters = drawRearCar(ctx2d(canvas), PLAYER_SHAPE, colors, lean, brake, frame);
        return { canvas, fogged: [], w: PLAYER_SHAPE.w, h: PLAYER_SHAPE.h, emitters };
      }),
    ),
  );
  return { sprites, player };
}
