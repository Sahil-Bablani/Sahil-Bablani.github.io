/**
 * Procedurally generated, original pixel art. Everything is drawn with integer pixel runs
 * so it stays crisp when scaled with nearest-neighbour filtering.
 */
import { createRng, randRange } from '../rng';
import { PLAYER_SPRITE_H, PLAYER_SPRITE_W, SPRITE_META, type SpriteId } from '../spriteMeta';
import { ctx2d, disc, hline, makeCanvas, mix, pixelText, rect, type Ctx2D } from './canvas';
import {
  accessDenied, barrier, campusHall, colonialHouse, idahoCapitol, interstateSign, pontoonDeck, sbuHospital, tunnelPortal, diner, duneGrass, FIR_COLORS, flagpole, grainSilo, highwaySign,
  letterSign, lighthouse, monumentSign, picketFence, PINE_TO_COLORS, redBarn, roundTree, sagebrush, studioBuilding,
  techCampus, utilityPole, waterTower,
} from './chapterArt';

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

export interface CarColors {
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

export interface CarShape {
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

export const PLAYER_SHAPE: CarShape = {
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
export function drawRearCar(ctx: Ctx2D, s: CarShape, c: CarColors, lean: number, brake: boolean, frame: number): Emitter[] {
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
  car_streetcar: {
    shape: { w: 110, h: 70, roofTop: 1, roofHalf: 46, glassBottom: 26, glassHalfTop: 40, glassHalfBottom: 42, tailTop: 34, tailBottom: 42, bodyHalf: 50, bumperBottom: 56, tireTop: 54, tireBottom: 64, tireInner: 38, tailLen: 8, quadExhaust: false, thirdBrake: true },
    colors: { body: '#c4202c', bodyHi: '#ff7a72', bodyShade: '#7a1018', chrome: '#f0ece4' },
  },
  car_wagon: {
    shape: { w: 100, h: 46, roofTop: 2, roofHalf: 26, glassBottom: 15, glassHalfTop: 24, glassHalfBottom: 29, tailTop: 19, tailBottom: 25, bodyHalf: 46, bumperBottom: 33, tireTop: 30, tireBottom: 41, tireInner: 33, tailLen: 8, quadExhaust: false },
    colors: { body: '#d8c49a', bodyHi: '#fff0cc', bodyShade: '#8a6a44', chrome: '#e8e8f0' },
  },
  car_pickup: {
    shape: { w: 104, h: 52, roofTop: 2, roofHalf: 30, glassBottom: 12, glassHalfTop: 28, glassHalfBottom: 32, tailTop: 22, tailBottom: 30, bodyHalf: 49, bumperBottom: 40, tireTop: 37, tireBottom: 48, tireInner: 35, tailLen: 6, quadExhaust: false },
    colors: { body: '#a85a2c', bodyHi: '#e8945a', bodyShade: '#6a3418' },
  },
  car_suv_blue: {
    shape: { w: 104, h: 54, roofTop: 1, roofHalf: 34, glassBottom: 18, glassHalfTop: 30, glassHalfBottom: 35, tailTop: 24, tailBottom: 31, bodyHalf: 49, bumperBottom: 41, tireTop: 38, tireBottom: 49, tireInner: 35, tailLen: 12, quadExhaust: false, lightBar: true },
    colors: { body: '#2a3e88', bodyHi: '#7590e6', bodyShade: '#1a275e' },
  },
};

export interface TreeColors {
  base: string;
  dark: string;
  light: string;
  rim: string;
}

export function conifer(ctx: Ctx2D, w: number, h: number, seed: number, cedar: boolean, colors?: TreeColors): void {
  const rng = createRng(seed);
  const cx = Math.floor(w / 2);
  const base = colors?.base ?? (cedar ? '#1c4442' : '#1f4a44');
  const dark = colors?.dark ?? (cedar ? '#122c2e' : '#13332f');
  const light = colors?.light ?? (cedar ? '#2d6260' : '#2e6656');
  const rim = colors?.rim ?? '#b9729a';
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

export function bush(ctx: Ctx2D, w: number, h: number): void {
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

export function lamp(ctx: Ctx2D, w: number, h: number): Emitter[] {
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

export function railing(ctx: Ctx2D, w: number, h: number): void {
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

export function blit(ctx: Ctx2D, src: HTMLCanvasElement, cx: number, y: number): void {
  ctx.drawImage(src, Math.round(cx - src.width / 2), Math.round(y));
}

export function billboard(ctx: Ctx2D, w: number, h: number, lines: [string, string], color: string, accent: string): Emitter[] {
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

export function windowGrid(
  ctx: Ctx2D, x0: number, y0: number, x1: number, y1: number, cw: number, ch: number,
  lit: string[], dark: string, rng: () => number, litChance: number,
): void {
  for (let y = y0; y + ch - 1 <= y1; y += ch + 2) {
    for (let x = x0; x + cw - 1 <= x1; x += cw + 2) {
      rect(ctx, x, y, cw, ch, rng() < litChance ? lit[Math.floor(rng() * lit.length)] : dark);
    }
  }
}

/** Where the road begins: a low, modern hospital campus with a lit sign band. */
function hospital(ctx: Ctx2D, w: number, h: number): Emitter[] {
  const rng = createRng(77);
  // Rear wing.
  rect(ctx, 20, 18, w - 64, h - 18, '#2a2650');
  rect(ctx, 20, 18, w - 64, 2, '#7d72b8');
  windowGrid(ctx, 26, 26, w - 50, h - 50, 6, 4, ['#ffe2a8', '#bfe6ff'], '#1b1838', rng, 0.55);
  // Front block.
  rect(ctx, 0, 50, w, h - 50, '#353062');
  rect(ctx, 0, 50, w, 2, '#a99ae0');
  windowGrid(ctx, 6, 76, w - 8, h - 26, 8, 5, ['#ffe9b8', '#ffd08a', '#c9ecff'], '#211d44', rng, 0.6);
  // Colourful facade panels.
  const panels = ['#ff6b8b', '#ffd24f', '#4fd6c8', '#8f7bff', '#ff9f4f'];
  for (let k = 0; k < 10; k++) rect(ctx, 8 + k * 20, 70, 12, 3, panels[k % panels.length]);
  // Sign band, raised above the roofline so it reads from a distance.
  rect(ctx, 34, 22, w - 68, 46, '#120e26');
  rect(ctx, 34, 22, w - 68, 2, '#4ff0ff');
  rect(ctx, 34, 66, w - 68, 2, '#4ff0ff');
  for (const [line, y] of [["BC CHILDREN'S", 25], ['HOSPITAL', 45]] as const) {
    blit(ctx, pixelText(line, 18, '#4ff0ff'), w / 2 + 1, y + 1);
    blit(ctx, pixelText(line, 18, '#ffffff'), w / 2, y);
  }
  // Glass entrance canopy.
  rect(ctx, w / 2 - 26, h - 24, 52, 24, '#4a6bb0');
  for (let x = w / 2 - 24; x < w / 2 + 24; x += 6) rect(ctx, x, h - 22, 4, 22, '#bfe6ff');
  rect(ctx, w / 2 - 32, h - 28, 64, 4, '#d8d2f0');
  // Rooftop helipad beacon.
  rect(ctx, w - 70, 12, 24, 6, '#3a3560');
  return [
    { x: w / 2, y: 45, r: 40, color: '#4ff0ff' },
    { x: w / 2, y: h - 12, r: 20, color: '#bfe6ff' },
    { x: w - 58, y: 11, r: 5, color: '#ff4060' },
  ];
}

/** Bridge portal: twin concrete towers joined by a lit beam, spanning the deck. */
function bridgeSpan(ctx: Ctx2D, w: number, h: number): Emitter[] {
  const towerW = 22;
  const em: Emitter[] = [];
  for (const x of [0, w - towerW]) {
    rect(ctx, x, 0, towerW, h, '#3b3566');
    rect(ctx, x + 2, 0, 3, h, '#8f84c8');
    rect(ctx, x + towerW - 4, 0, 4, h, '#262145');
    for (let y = 30; y < h - 10; y += 22) rect(ctx, x + 6, y, towerW - 12, 10, '#1d1938');
    rect(ctx, x - 2, 0, towerW + 4, 5, '#c7bdf0');
    em.push({ x: x + towerW / 2, y: 1, r: 6, color: '#ff4060' });
  }
  // Cross beam with a row of deck lights underneath.
  rect(ctx, towerW, 16, w - towerW * 2, 12, '#2f2a55');
  rect(ctx, towerW, 16, w - towerW * 2, 2, '#a99ae0');
  rect(ctx, towerW, 26, w - towerW * 2, 2, '#1a1634');
  for (let x = towerW + 10; x < w - towerW - 6; x += 22) {
    rect(ctx, x, 28, 6, 2, '#ffe6b0');
    em.push({ x: x + 3, y: 30, r: 9, color: '#ffcf7a' });
  }
  // Suspender cables fanning down from the towers.
  for (let k = 1; k <= 4; k++) {
    for (let y = 30; y < h; y += 2) {
      const t = (y - 30) / (h - 30);
      rect(ctx, towerW + k * 6 * t * 2, y, 1, 1, '#8f84c8');
      rect(ctx, w - towerW - 1 - k * 6 * t * 2, y, 1, 1, '#8f84c8');
    }
  }
  return em;
}

/** Downtown storefront: upper floors, an awning, and a glowing shop window. */
export function shop(
  ctx: Ctx2D, w: number, h: number, seed: number, facade: string, trim: string, awning: string, neon: string, label: string,
  windows: string[] = ['#ffe2a8', '#ffc7d8', '#c9ecff'],
): Emitter[] {
  const rng = createRng(seed);
  rect(ctx, 0, 0, w, h, facade);
  rect(ctx, 0, 0, w, 3, trim);
  rect(ctx, 0, 3, w, 1, mix(facade, '#000000', 0.4));
  windowGrid(ctx, 6, 10, w - 6, h - 48, 9, 9, windows, mix(facade, '#000000', 0.45), rng, 0.6);
  // Neon blade sign.
  const sign = pixelText(label, 9, '#ffffff');
  rect(ctx, w / 2 - sign.width / 2 - 4, h - 46, sign.width + 8, 13, '#120e26');
  blit(ctx, pixelText(label, 9, neon), w / 2 + 1, h - 44);
  blit(ctx, sign, w / 2, h - 45);
  // Striped awning.
  for (let x = 0; x < w; x += 8) rect(ctx, x, h - 32, 4, 6, awning);
  for (let x = 4; x < w; x += 8) rect(ctx, x, h - 32, 4, 6, '#f2eefc');
  // Shop window and door.
  rect(ctx, 4, h - 26, w - 8, 26, '#2a2140');
  rect(ctx, 6, h - 24, w - 28, 20, '#ffd9a0');
  rect(ctx, 6, h - 24, w - 28, 3, '#fff1d6');
  for (let x = 10; x < w - 24; x += 12) rect(ctx, x, h - 12, 6, 8, mix('#ffd9a0', facade, 0.5));
  rect(ctx, w - 18, h - 22, 10, 22, '#5a3a5c');
  return [
    { x: w / 2, y: h - 40, r: 16, color: neon },
    { x: (w - 20) / 2, y: h - 14, r: 18, color: '#ffc27a' },
  ];
}

/** Glass downtown tower set back from the street. */
export function tower(ctx: Ctx2D, w: number, h: number, seed: number, body: string, glass: string[]): Emitter[] {
  const rng = createRng(seed);
  rect(ctx, 6, 10, w - 12, h - 10, body);
  rect(ctx, 0, 24, w, h - 24, mix(body, '#ffffff', 0.06));
  rect(ctx, 0, 24, 2, h - 24, '#9f93d8');
  rect(ctx, w / 2 - 1, 0, 2, 10, '#7d72b8');
  windowGrid(ctx, 4, 28, w - 4, h - 4, 4, 3, glass, mix(body, '#000000', 0.35), rng, 0.45);
  return [{ x: w / 2, y: 1, r: 5, color: '#ff4060' }];
}

export function streetSign(ctx: Ctx2D, w: number, h: number, label: string): Emitter[] {
  const cx = Math.floor(w / 2);
  rect(ctx, cx - 1, 16, 3, h - 16, '#5a5878');
  rect(ctx, cx - 1, 16, 1, h - 16, '#9a97b8');
  const text = pixelText(label, 10, '#ffffff');
  const sw = Math.min(w, text.width + 10);
  rect(ctx, cx - sw / 2, 2, sw, 16, '#ffffff');
  rect(ctx, cx - sw / 2 + 1, 3, sw - 2, 14, '#1e6b45');
  blit(ctx, text, cx, 3);
  return [];
}

export function parkSign(ctx: Ctx2D, w: number, h: number, lines: [string, string]): Emitter[] {
  rect(ctx, 14, 30, 5, h - 30, '#4a2e24');
  rect(ctx, w - 19, 30, 5, h - 30, '#4a2e24');
  rect(ctx, 0, 0, w, 36, '#5c3a2a');
  rect(ctx, 0, 0, w, 2, '#9a6a4a');
  rect(ctx, 2, 2, w - 4, 32, '#6e4632');
  for (let y = 8; y < 34; y += 7) rect(ctx, 2, y, w - 4, 1, '#5c3a2a');
  blit(ctx, pixelText(lines[0], 12, '#f4e6c8'), w / 2, 3);
  blit(ctx, pixelText(lines[1], 8, '#e0c89a'), w / 2, 21);
  return [{ x: w / 2, y: 18, r: 14, color: '#ffcf7a' }];
}

/**
 * A stylized carved pole in the spirit of the Brockton Point totem poles. Generic shapes only;
 * it doesn't copy any specific pole's design.
 */
function totem(ctx: Ctx2D, w: number, h: number, seed: number, wings: boolean): void {
  const rng = createRng(seed);
  const cx = Math.floor(w / 2);
  const half = 8;
  const palettes = [
    ['#b8323a', '#1a1414', '#e8dcc0'],
    ['#2f8a86', '#1a1414', '#e8dcc0'],
    ['#1a1414', '#b8323a', '#e8dcc0'],
    ['#d8c49a', '#1a1414', '#2f8a86'],
  ];
  rect(ctx, cx - half, 10, half * 2, h - 10, '#6a4434');
  rect(ctx, cx - half, 10, 2, h - 10, '#8c5e46');
  let y = 14;
  let k = Math.floor(rng() * palettes.length);
  while (y < h - 18) {
    const fh = 18 + Math.floor(rng() * 8);
    const [base, line, accent] = palettes[k++ % palettes.length];
    rect(ctx, cx - half, y, half * 2, fh - 2, base);
    // Brow and eyes.
    rect(ctx, cx - half + 2, y + 3, half * 2 - 4, 2, line);
    rect(ctx, cx - 6, y + 6, 4, 3, accent);
    rect(ctx, cx + 2, y + 6, 4, 3, accent);
    rect(ctx, cx - 5, y + 7, 2, 1, line);
    rect(ctx, cx + 3, y + 7, 2, 1, line);
    // Beak or mouth.
    if (rng() < 0.4) {
      rect(ctx, cx - 2, y + 10, 4, 6, accent);
      rect(ctx, cx - 1, y + 15, 2, 2, line);
    } else {
      rect(ctx, cx - 5, y + 12, 10, 2, line);
      rect(ctx, cx - 4, y + 11, 8, 1, accent);
    }
    rect(ctx, cx - half, y + fh - 2, half * 2, 2, '#3a241c');
    y += fh;
  }
  // Crown figure, optionally with outstretched wings.
  rect(ctx, cx - half + 1, 2, half * 2 - 2, 10, '#1a1414');
  rect(ctx, cx - 3, 5, 2, 2, '#e8dcc0');
  rect(ctx, cx + 1, 5, 2, 2, '#e8dcc0');
  if (wings) {
    for (let i = 0; i < cx - half; i++) {
      const wy = 12 + Math.round(i * 0.35);
      rect(ctx, cx - half - 1 - i, wy, 1, 6 - Math.floor(i / 5), i % 4 < 2 ? '#1a1414' : '#b8323a');
      rect(ctx, cx + half + i, wy, 1, 6 - Math.floor(i / 5), i % 4 < 2 ? '#1a1414' : '#b8323a');
    }
  }
  rect(ctx, cx - half - 2, h - 4, half * 2 + 4, 4, '#3a3350');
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
  /** Returns (building on first use) the art for a sprite. */
  sprite(id: SpriteId): SpriteArt;
  /** [lean -1|0|1][brake 0|1][tire frame 0..2] */
  player: SpriteArt[][][];
}

export interface ArtOptions {
  fog: string;
  carRim: string;
  gateLabels: { start: string; milestone: string; finish: string };
}

type Draw = (ctx: Ctx2D, w: number, h: number) => Emitter[] | void;

/** Every sprite's drawing routine. Art is generated lazily, per stage (fog tint and gate labels vary). */
function drawers(opts: ArtOptions): Record<SpriteId, Draw> {
  const traffic = (id: string): Draw => (ctx) => {
    const def = TRAFFIC[id];
    const shape = { ...PLAYER_SHAPE, quadExhaust: false, thirdBrake: false, ...def.shape } as CarShape;
    const colors = { ...PLAYER_COLORS('#ffffff'), glass: '#141a30', glassHi: '#56609a', ...def.colors } as CarColors;
    return drawRearCar(ctx, shape, colors, 0, false, 0);
  };
  return {
    conifer: (ctx, w, h) => conifer(ctx, w, h, 5, false),
    cedar: (ctx, w, h) => conifer(ctx, w, h, 9, true),
    blossom: (ctx, w, h) => blossom(ctx, w, h, 13),
    bush,
    rock,
    lamp,
    railing,
    sailboat,
    billboard_welcome: (ctx, w, h) => billboard(ctx, w, h, ['VANCOUVER', 'BRITISH COLUMBIA'], '#ff4fa3', '#4ff0ff'),
    billboard_title: (ctx, w, h) => billboard(ctx, w, h, ['THE ROAD', 'SO FAR'], '#4ff0ff', '#ffd24f'),
    hospital,
    bridge_span: bridgeSpan,
    shop_a: (ctx, w, h) => shop(ctx, w, h, 31, '#5a3050', '#d48aa8', '#c0284f', '#ff4fa3', 'CAFE'),
    shop_b: (ctx, w, h) => shop(ctx, w, h, 37, '#2e3a66', '#8fb0ff', '#2f8a86', '#4ff0ff', 'BOOKS'),
    shop_c: (ctx, w, h) => shop(ctx, w, h, 41, '#4a3a2e', '#e0b080', '#8f6bd8', '#ffd24f', 'NOODLES'),
    tower_a: (ctx, w, h) => tower(ctx, w, h, 43, '#26244e', ['#9fd0ff', '#ffe2a8', '#6fb6e6']),
    tower_b: (ctx, w, h) => tower(ctx, w, h, 53, '#2e2246', ['#ffd88a', '#ffb4c8', '#c9ecff']),
    sign_robson: (ctx, w, h) => streetSign(ctx, w, h, 'ROBSON ST'),
    sign_stanley: (ctx, w, h) => parkSign(ctx, w, h, ['STANLEY PARK', 'SEAWALL · BROCKTON POINT']),
    sign_brockton: (ctx, w, h) => parkSign(ctx, w, h, ['BROCKTON POINT', 'TOTEM POLES']),
    totem_a: (ctx, w, h) => totem(ctx, w, h, 3, true),
    totem_b: (ctx, w, h) => totem(ctx, w, h, 8, false),
    totem_c: (ctx, w, h) => totem(ctx, w, h, 15, false),
    gate_start: (ctx, w, h) => gate(ctx, w, h, opts.gateLabels.start, '#4ff0ff', false),
    gate_milestone: (ctx, w, h) => gate(ctx, w, h, opts.gateLabels.milestone, '#ffd24f', false),
    gate_finish: (ctx, w, h) => gate(ctx, w, h, opts.gateLabels.finish, '#ff4fa3', true),
    car_sedan_white: traffic('car_sedan_white'),
    car_sedan_red: traffic('car_sedan_red'),
    car_hatch_teal: traffic('car_hatch_teal'),
    car_van_silver: traffic('car_van_silver'),
    car_suv_blue: traffic('car_suv_blue'),
    car_streetcar: traffic('car_streetcar'),
    car_wagon: traffic('car_wagon'),
    car_pickup: traffic('car_pickup'),
    // Shared scenery.
    fir: (ctx, w, h) => conifer(ctx, w, h, 19, true, FIR_COLORS),
    pine_to: (ctx, w, h) => conifer(ctx, w, h, 23, false, PINE_TO_COLORS),
    maple_orange: (ctx, w, h) => roundTree(ctx, w, h, 29, ['#7a2e14', '#c4561c', '#e8842a', '#ffc25a']),
    maple_red: (ctx, w, h) => roundTree(ctx, w, h, 33, ['#5e1420', '#a8262c', '#d8483a', '#ff8a5a']),
    cottonwood: (ctx, w, h) => roundTree(ctx, w, h, 39, ['#3c5a1c', '#5e7e26', '#8aa63a', '#d4c860'], '#5a4632'),
    sage: (ctx, w, h) => sagebrush(ctx, w, h, 7),
    pole: utilityPole,
    fence: picketFence,
    dune_grass: (ctx, w, h) => duneGrass(ctx, w, h, 17),
    barrier,
    // Toronto.
    condo_a: (ctx, w, h) => tower(ctx, w, h, 61, '#0e1e22', ['#3fd0b0', '#9fe8d8', '#e0b860', '#1f8a7a']),
    condo_b: (ctx, w, h) => tower(ctx, w, h, 67, '#101a24', ['#6ab8d8', '#3fd0b0', '#f0d08a']),
    shop_to_a: (ctx, w, h) => shop(ctx, w, h, 71, '#1a2a2c', '#3fd0b0', '#0e5a52', '#3fd0b0', 'RECORDS', ['#9fe8d8', '#e0b860', '#3fd0b0']),
    shop_to_b: (ctx, w, h) => shop(ctx, w, h, 73, '#22201c', '#d8b060', '#6a5428', '#e0b860', 'EATS', ['#f4e2b0', '#9fe8d8', '#e0b860']),
    sign_toronto: (ctx, w, h) => letterSign(ctx, w, h, 'TORONTO', ['#3fd0b0', '#e0b860', '#5ab8e8', '#3fd0b0', '#e0b860', '#5ab8e8', '#3fd0b0']),
    sign_lakeshore: (ctx, w, h) => streetSign(ctx, w, h, 'LAKE SHORE'),
    billboard_toronto: (ctx, w, h) => billboard(ctx, w, h, ['TORONTO', 'ONTARIO'], '#3fd0b0', '#e0b860'),
    // Long Island.
    house_a: (ctx, w, h) => colonialHouse(ctx, w, h, '#f2ecdc', '#2a3a5a', '#4a4a52'),
    house_b: (ctx, w, h) => colonialHouse(ctx, w, h, '#a8bcc8', '#f2ecdc', '#3a3a42'),
    house_c: (ctx, w, h) => colonialHouse(ctx, w, h, '#e8d4a0', '#2a4a32', '#5a3a30'),
    barn: redBarn,
    diner,
    flagpole,
    campus_hall: (ctx, w, h) => campusHall(ctx, w, h, 83),
    sign_stony_brook: (ctx, w, h) => monumentSign(ctx, w, h, ['STONY BROOK', 'UNIVERSITY'], '#5a1e22', '#ffffff', '#e8c87a'),
    lighthouse,
    sign_montauk: (ctx, w, h) => highwaySign(ctx, w, h, ['MONTAUK', 'POINT'], 'up'),
    billboard_li: (ctx, w, h) => billboard(ctx, w, h, ['LONG ISLAND', 'SUFFOLK COUNTY, NY'], '#ff8a4f', '#ffe08a'),
    // Boise.
    shop_bo_a: (ctx, w, h) => shop(ctx, w, h, 89, '#7a4a32', '#e8c08a', '#2a6a4a', '#ffd24f', 'GROCER', ['#ffe2a8', '#fff0cc', '#c9ecff']),
    shop_bo_b: (ctx, w, h) => shop(ctx, w, h, 97, '#5a3a2a', '#f0d0a0', '#a8282a', '#ff8a4f', 'THEATRE', ['#ffe2a8', '#ffd08a', '#c9ecff']),
    sign_capitol: (ctx, w, h) => streetSign(ctx, w, h, 'CAPITOL BLVD'),
    capitol: idahoCapitol,
    sbu_hospital: sbuHospital,
    access_denied: accessDenied,
    tunnel_portal: tunnelPortal,
    pontoon_deck: pontoonDeck,
    i90_sign: (ctx, w, h) => interstateSign(ctx, w, h, '90', ['EAST', 'BELLEVUE']),
    sign_mercer: (ctx, w, h) => highwaySign(ctx, w, h, ['MERCER', 'ISLAND'], 'up'),
    water_tower: waterTower,
    silo: grainSilo,
    sign_micron: (ctx, w, h) => highwaySign(ctx, w, h, ['MICRON HQ', 'TURN LEFT'], 'left'),
    tech_campus: (ctx, w, h) => techCampus(ctx, w, h, 101),
    billboard_boise: (ctx, w, h) => billboard(ctx, w, h, ['BOISE', 'IDAHO'], '#ff8a4f', '#ffd24f'),
    // Seattle / Bellevue / Redmond.
    glass_a: (ctx, w, h) => tower(ctx, w, h, 103, '#14242c', ['#8ad0e8', '#c8f0ff', '#ffe2a8']),
    glass_b: (ctx, w, h) => tower(ctx, w, h, 107, '#18222e', ['#6ab8d8', '#d8f4ff', '#a8e8c8']),
    sign_bellevue: (ctx, w, h) => highwaySign(ctx, w, h, ['BELLEVUE', 'REDMOND'], 'up'),
    sign_redmond: (ctx, w, h) => highwaySign(ctx, w, h, ['REDMOND', 'STUDIO B'], 'right'),
    studio_b: (ctx, w, h) => studioBuilding(ctx, w, h, 109, 'STUDIO B'),
    billboard_seattle: (ctx, w, h) => billboard(ctx, w, h, ['SEATTLE', 'WASHINGTON'], '#4ff0d0', '#9fd0ff'),
  };
}

/** Sprite art for one stage. Sprites are drawn on first use and cached. */
export function buildSprites(opts: ArtOptions): SpriteBank {
  const draw = drawers(opts);
  const cache = new Map<SpriteId, SpriteArt>();
  const sprite = (id: SpriteId): SpriteArt => {
    let art = cache.get(id);
    if (!art) {
      const { w, h } = SPRITE_META[id];
      const canvas = makeCanvas(w, h);
      const emitters = draw[id](ctx2d(canvas), w, h) || [];
      art = { canvas, fogged: withFog(canvas, opts.fog), w, h, emitters };
      cache.set(id, art);
    }
    return art;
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
  return { sprite, player };
}
