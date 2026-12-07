import { VIEW_H, VIEW_W } from '../constants';
import { createRng, pick, randRange } from '../rng';
import type { BackdropLayer, StagePalette } from '../stages/types';
import { ctx2d, hline, makeCanvas, mix, rect, type Ctx2D } from './canvas';
import type { Emitter } from './spriteArt';

export const HORIZON_Y = Math.round(VIEW_H / 2);
/** Layers extend below the horizon so dips in the road never reveal empty sky. */
const BASE_EXTRA = 48;
export const LAYER_W = VIEW_W * 2;

export interface BackdropArt {
  canvas: HTMLCanvasElement;
  parallax: number;
  /** Top of the layer in screen space. */
  y: number;
  emitters: Emitter[];
}

export function buildSky(p: StagePalette): HTMLCanvasElement {
  const c = makeCanvas(VIEW_W, VIEW_H);
  const ctx = ctx2d(c);
  const g = ctx.createLinearGradient(0, 0, 0, HORIZON_Y + 10);
  for (const [stop, color] of p.sky) g.addColorStop(stop, color);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // Dither bands for a retro look.
  for (let y = 0; y < HORIZON_Y; y += 2) {
    ctx.globalAlpha = 0.05;
    ctx.fillStyle = y % 4 === 0 ? '#ffffff' : '#000000';
    ctx.fillRect(0, y, VIEW_W, 1);
  }
  ctx.globalAlpha = 1;
  return c;
}

export interface Star {
  x: number;
  y: number;
  phase: number;
  bright: boolean;
}

export function buildStars(count: number, seed: number): Star[] {
  const rng = createRng(seed);
  return Array.from({ length: count }, () => ({
    x: Math.floor(rng() * LAYER_W),
    y: Math.floor(Math.pow(rng(), 1.6) * HORIZON_Y * 0.6),
    phase: rng() * Math.PI * 2,
    bright: rng() < 0.15,
  }));
}

/** Retro striped sun. */
export function buildSun(p: NonNullable<StagePalette['sun']>): HTMLCanvasElement {
  const r = p.radius;
  const c = makeCanvas(r * 2 + 2, r * 2 + 2);
  const ctx = ctx2d(c);
  for (let y = -r; y <= r; y++) {
    const t = (y + r) / (2 * r);
    const lowerHalf = y > -r * 0.1;
    if (lowerHalf) {
      const band = Math.floor((y + r * 0.1) / 3.2);
      const gap = Math.max(1, Math.floor(band / 2.2));
      if ((y + r * 0.1) % 7 < gap) continue;
    }
    const half = Math.floor(Math.sqrt(r * r - y * y));
    hline(ctx, r + 1 - half, r + 1 + half, y + r + 1, mix(p.top, p.bottom, t));
  }
  return c;
}

function periodicNoise(rng: () => number, n: number, terms: number, roughness: number): number[] {
  const comps = Array.from({ length: terms }, (_, k) => ({
    f: k + 1 + Math.floor(rng() * (k + 1)),
    a: Math.pow(roughness, k) * (0.6 + rng() * 0.6),
    ph: rng() * Math.PI * 2,
  }));
  const sum = comps.reduce((s, c) => s + c.a, 0);
  return Array.from({ length: n }, (_, x) => comps.reduce((s, c) => s + c.a * Math.sin((2 * Math.PI * c.f * x) / n + c.ph), 0) / sum);
}

function mountains(layer: Extract<BackdropLayer, { kind: 'mountains' }>): BackdropArt {
  const h = layer.height + BASE_EXTRA;
  const c = makeCanvas(LAYER_W, h);
  const ctx = ctx2d(c);
  const rng = createRng(layer.seed);
  const base = periodicNoise(rng, LAYER_W, 7, layer.roughness * 0.62);
  const detail = periodicNoise(rng, LAYER_W, 5, 0.9).map((v, i) => v * 0.25 + Math.sin(i * 0.9) * 0.015);
  const ridge = base.map((v, i) => Math.round(layer.height * (1 - (0.55 + 0.45 * v + detail[i] * layer.roughness * 0.5))));
  const snowTop = layer.height * (1 - (layer.snowLine ?? 1));
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, layer.color);
  grad.addColorStop(0.75, layer.shade);
  for (let x = 0; x < LAYER_W; x++) {
    const top = Math.max(0, ridge[x]);
    ctx.fillStyle = grad;
    ctx.fillRect(x, top, 1, h - top);
    const prev = ridge[(x - 1 + LAYER_W) % LAYER_W];
    if (layer.rim && prev >= ridge[x]) rect(ctx, x, top, 1, 1, layer.rim);
    if (layer.snow && top < snowTop) {
      const depth = Math.round((snowTop - top) * 0.6 + ((x * 7) % 3));
      rect(ctx, x, top, 1, depth, prev > ridge[x] ? layer.snow : mix(layer.snow, layer.color, 0.45));
    }
  }
  return { canvas: c, parallax: layer.parallax, y: HORIZON_Y - layer.height, emitters: [] };
}

function skyline(layer: Extract<BackdropLayer, { kind: 'skyline' }>): BackdropArt {
  const waterH = layer.water ? layer.water.height + BASE_EXTRA : BASE_EXTRA;
  const h = layer.height + waterH;
  const c = makeCanvas(LAYER_W, h);
  const ctx = ctx2d(c);
  const rng = createRng(layer.seed);
  const ground = layer.height;
  const emitters: Emitter[] = [];
  const x0 = Math.floor(layer.from * LAYER_W);
  const x1 = Math.floor(layer.to * LAYER_W);
  const buildings: Array<{ x: number; w: number; top: number }> = [];
  for (let x = x0; x < x1; ) {
    const w = Math.round(randRange(rng, 7, 20));
    const center = 1 - Math.abs((x - x0) / (x1 - x0) - 0.5) * 2;
    const bh = Math.round(randRange(rng, 0.25, 0.55) * layer.height + center * layer.height * 0.45 * rng());
    buildings.push({ x, w, top: ground - Math.min(layer.height - 4, bh) });
    x += w - Math.round(randRange(rng, 0, 3));
  }
  // Slim observation tower with a saucer top.
  const tx = Math.round(x0 + (x1 - x0) * 0.62);
  buildings.push({ x: tx, w: 6, top: 6 });

  const draw = (b: { x: number; w: number; top: number }, isTower: boolean) => {
    rect(ctx, b.x, b.top, b.w, ground - b.top, layer.color);
    rect(ctx, b.x + b.w - 2, b.top, 2, ground - b.top, layer.shade);
    if (isTower) {
      rect(ctx, b.x - 5, b.top, b.w + 10, 4, layer.color);
      rect(ctx, b.x - 5, b.top + 1, b.w + 10, 1, pick(rng, layer.windows));
      rect(ctx, b.x + 2, b.top - 6, 1, 6, layer.shade);
      emitters.push({ x: b.x + 2, y: b.top - 6, r: 3, color: '#ff4060' });
      return;
    }
    for (let y = b.top + 3; y < ground - 2; y += 3) {
      for (let x = b.x + 1; x < b.x + b.w - 2; x += 2) {
        if (rng() < 0.38) rect(ctx, x, y, 1, 1, pick(rng, layer.windows));
      }
    }
    if (rng() < 0.3) {
      const neon = pick(rng, layer.neon);
      rect(ctx, b.x, b.top, b.w, 1, neon);
      emitters.push({ x: b.x + b.w / 2, y: b.top, r: 4, color: neon });
    }
  };
  buildings.forEach((b) => draw(b, b.x === tx && b.w === 6));

  if (layer.water) {
    const w = layer.water;
    rect(ctx, 0, ground, LAYER_W, h - ground, w.color);
    for (let y = ground + 1; y < h; y += 2) {
      for (let i = 0; i < 18; i++) {
        const x = Math.floor(rng() * LAYER_W);
        const len = Math.round(randRange(rng, 2, 8));
        const near = x > x0 && x < x1;
        rect(ctx, x, y, len, 1, near && rng() < 0.6 ? pick(rng, layer.windows) : mix(w.color, w.glint, 0.35));
      }
    }
    rect(ctx, 0, ground, LAYER_W, 1, mix(w.color, w.glint, 0.5));
  }
  return { canvas: c, parallax: layer.parallax, y: HORIZON_Y - ground, emitters };
}

function clouds(layer: Extract<BackdropLayer, { kind: 'clouds' }>): BackdropArt {
  const h = 60;
  const c = makeCanvas(LAYER_W, h);
  const ctx = ctx2d(c);
  const rng = createRng(layer.seed);
  for (let i = 0; i < 9; i++) {
    const cw = Math.round(randRange(rng, 60, 170));
    const cx = Math.floor(rng() * LAYER_W);
    const cy = Math.floor(randRange(rng, 8, h - 10));
    const ch = Math.round(randRange(rng, 3, 6));
    for (let r = 0; r < ch; r++) {
      const inset = Math.round(Math.abs(r - ch / 2) * 8 + rng() * 6);
      const color = r === ch - 1 ? layer.highlight : mix(layer.color, layer.highlight, r / ch / 2);
      for (const off of [0, -LAYER_W]) hline(ctx, cx + inset + off, cx + cw - inset + off, cy + r, color);
    }
  }
  return { canvas: c, parallax: layer.parallax, y: Math.round(HORIZON_Y * layer.y) - h / 2, emitters: [] };
}

export function buildBackdrop(layers: BackdropLayer[]): BackdropArt[] {
  return layers.map((l) => (l.kind === 'mountains' ? mountains(l) : l.kind === 'skyline' ? skyline(l) : clouds(l)));
}

export function drawLayer(ctx: Ctx2D, layer: BackdropArt, yaw: number, extraOffset = 0): number {
  const offset = (((yaw * layer.parallax * LAYER_W * 1.6 + extraOffset) % LAYER_W) + LAYER_W) % LAYER_W;
  const x = -Math.round(offset);
  ctx.drawImage(layer.canvas, x, layer.y);
  if (x + LAYER_W < VIEW_W) ctx.drawImage(layer.canvas, x + LAYER_W, layer.y);
  return x;
}
