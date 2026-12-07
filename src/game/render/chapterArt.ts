/**
 * Original pixel art for chapters 2-5 (Toronto, Long Island, Boise, Seattle/Redmond).
 * Landmarks are stylized and generic: no logos, trademarks or copied designs.
 */
import { createRng, randRange } from '../rng';
import { disc, hline, mix, pixelText, rect, type Ctx2D } from './canvas';
import { blit, windowGrid, type Emitter } from './spriteArt';

/** Leafy round-crowned tree (autumn maples, cottonwoods). */
export function roundTree(ctx: Ctx2D, w: number, h: number, seed: number, colors: [string, string, string, string], trunk = '#3a2a22'): Emitter[] {
  const rng = createRng(seed);
  const cx = Math.floor(w / 2);
  const trunkH = Math.round(h * 0.42);
  rect(ctx, cx - 3, h - trunkH, 6, trunkH, trunk);
  rect(ctx, cx - 3, h - trunkH, 2, trunkH, mix(trunk, '#ffffff', 0.2));
  for (let i = 0; i < 3; i++) {
    const dir = i % 2 ? 1 : -1;
    for (let s = 0; s < 10; s++) rect(ctx, cx + dir * s, h - trunkH - s - i * 5, 2, 2, trunk);
  }
  for (let layer = 0; layer < 4; layer++) {
    const n = 15 - layer * 2;
    for (let i = 0; i < n; i++) {
      const a = rng() * Math.PI * 2;
      const d = rng() * (w / 2 - 12);
      disc(ctx, cx + Math.cos(a) * d, h * 0.38 + Math.sin(a) * d * 0.62 - layer * 2, Math.round(randRange(rng, 7, 11) - layer * 1.5), colors[layer]);
    }
  }
  for (let i = 0; i < 30; i++) rect(ctx, rng() * w, h * 0.12 + rng() * h * 0.45, 1, 1, mix(colors[3], '#ffffff', 0.5));
  return [];
}

export function sagebrush(ctx: Ctx2D, w: number, h: number, seed: number): void {
  const rng = createRng(seed);
  for (let i = 0; i < 9; i++) {
    const x = 6 + rng() * (w - 12);
    const y = h - 5 - rng() * 6;
    disc(ctx, x, y, Math.round(randRange(rng, 3, 6)), i % 3 === 0 ? '#8a9a74' : i % 3 === 1 ? '#6e7e5e' : '#a4b08a');
  }
  for (let x = 4; x < w - 4; x += 3) rect(ctx, x, h - 2, 1, 2, '#5a4a36');
}

export function utilityPole(ctx: Ctx2D, w: number, h: number): void {
  const cx = Math.floor(w / 2);
  rect(ctx, cx - 2, 6, 4, h - 6, '#4a3424');
  rect(ctx, cx - 2, 6, 1, h - 6, '#7a5a3e');
  rect(ctx, 0, 12, w, 3, '#4a3424');
  rect(ctx, 3, 18, w - 6, 2, '#4a3424');
  for (const x of [1, 6, w - 8, w - 3]) rect(ctx, x, 9, 2, 3, '#c8d8e0');
  rect(ctx, cx + 3, 30, 6, 9, '#6a6a72');
}

export function picketFence(ctx: Ctx2D, w: number, h: number): void {
  for (let x = 1; x < w; x += 5) {
    rect(ctx, x, 3, 3, h - 3, '#f2ecdc');
    rect(ctx, x + 1, 2, 1, 1, '#f2ecdc');
    rect(ctx, x + 2, 3, 1, h - 3, '#c8bea8');
  }
  rect(ctx, 0, 6, w, 2, '#e6dcc6');
  rect(ctx, 0, h - 4, w, 2, '#e6dcc6');
}

export function duneGrass(ctx: Ctx2D, w: number, h: number, seed: number): void {
  const rng = createRng(seed);
  for (let y = h - 8; y < h; y++) {
    const half = Math.round((w / 2) * Math.sqrt(Math.min(1, (y - (h - 9)) / 8)));
    hline(ctx, w / 2 - half, w / 2 + half, y, y < h - 5 ? '#e8cf9a' : '#d4b67e');
  }
  for (let i = 0; i < 26; i++) {
    const x = 4 + rng() * (w - 8);
    const len = Math.round(randRange(rng, 6, h - 8));
    const lean = rng() < 0.5 ? -1 : 1;
    for (let k = 0; k < len; k++) rect(ctx, Math.round(x + (lean * k * k) / (len * 3)), h - 7 - k, 1, 1, k > len * 0.6 ? '#e6d08a' : '#9aa25a');
  }
}

/** Clapboard colonial house with shutters, a porch and warm windows. */
export function colonialHouse(ctx: Ctx2D, w: number, h: number, siding: string, shutter: string, roof: string): Emitter[] {
  const wallTop = Math.round(h * 0.4);
  const roofPeak = 6;
  // Chimney.
  rect(ctx, w - 34, roofPeak + 2, 10, wallTop - roofPeak, '#8a3a2a');
  rect(ctx, w - 35, roofPeak, 12, 3, '#5a2a1e');
  for (let y = roofPeak; y < wallTop; y++) {
    const t = (y - roofPeak) / (wallTop - roofPeak);
    const half = Math.round(8 + t * (w / 2 - 4));
    hline(ctx, w / 2 - half, w / 2 + half, y, y % 3 === 0 ? mix(roof, '#000000', 0.25) : roof);
  }
  rect(ctx, 4, wallTop, w - 8, h - wallTop, siding);
  for (let y = wallTop + 3; y < h - 2; y += 3) hline(ctx, 4, w - 5, y, mix(siding, '#000000', 0.12));
  rect(ctx, 4, wallTop, w - 8, 2, '#ffffff');
  // Windows with shutters, two floors.
  const rows = [wallTop + 6, wallTop + Math.round((h - wallTop) * 0.5)];
  for (const y of rows) {
    for (let x = 14; x < w - 22; x += 26) {
      if (y === rows[1] && Math.abs(x + 6 - w / 2) < 12) continue;
      rect(ctx, x - 4, y, 3, 14, shutter);
      rect(ctx, x + 13, y, 3, 14, shutter);
      rect(ctx, x, y, 12, 14, '#f4ecd8');
      rect(ctx, x + 1, y + 1, 10, 12, '#ffd28a');
      rect(ctx, x + 1, y + 7, 10, 1, '#f4ecd8');
      rect(ctx, x + 6, y + 1, 1, 12, '#f4ecd8');
    }
  }
  // Door and porch.
  rect(ctx, w / 2 - 8, h - 24, 16, 24, '#f4ecd8');
  rect(ctx, w / 2 - 6, h - 22, 12, 22, shutter);
  rect(ctx, w / 2 - 22, h - 30, 44, 3, '#f4ecd8');
  for (const x of [w / 2 - 21, w / 2 + 19]) rect(ctx, x, h - 27, 2, 27, '#f4ecd8');
  rect(ctx, w / 2 + 3, h - 12, 2, 2, '#e0c060');
  return [
    { x: w / 2, y: h - 28, r: 8, color: '#ffcf7a' },
    { x: 20, y: rows[0] + 7, r: 8, color: '#ffb860' },
    { x: w - 28, y: rows[1] + 7, r: 8, color: '#ffb860' },
  ];
}

export function redBarn(ctx: Ctx2D, w: number, h: number): Emitter[] {
  const eave = Math.round(h * 0.42);
  const shoulder = Math.round(h * 0.22);
  for (let y = 4; y < eave; y++) {
    const half = y < shoulder ? Math.round(16 + ((y - 4) / (shoulder - 4)) * (w / 2 - 34)) : Math.round(w / 2 - 18 + ((y - shoulder) / (eave - shoulder)) * 16);
    hline(ctx, w / 2 - half, w / 2 + half, y, y < 7 ? '#5a3a30' : '#3a2a2a');
  }
  rect(ctx, 6, eave, w - 12, h - eave, '#a8282a');
  for (let x = 8; x < w - 8; x += 4) rect(ctx, x, eave, 1, h - eave, '#8a1e22');
  rect(ctx, 6, eave, w - 12, 2, '#f2ecdc');
  // Doors with white X bracing.
  const dw = 34;
  const dx = w / 2 - dw / 2;
  rect(ctx, dx, h - 44, dw, 44, '#8a1e22');
  rect(ctx, dx, h - 44, dw, 2, '#f2ecdc');
  rect(ctx, dx, h - 44, 2, 44, '#f2ecdc');
  rect(ctx, dx + dw - 2, h - 44, 2, 44, '#f2ecdc');
  for (let k = 0; k < 42; k++) {
    rect(ctx, dx + Math.round((k * (dw - 2)) / 42), h - 43 + k, 2, 1, '#f2ecdc');
    rect(ctx, dx + dw - 2 - Math.round((k * (dw - 2)) / 42), h - 43 + k, 2, 1, '#f2ecdc');
  }
  // Hayloft window.
  rect(ctx, w / 2 - 7, shoulder + 2, 14, 12, '#f2ecdc');
  rect(ctx, w / 2 - 5, shoulder + 4, 10, 8, '#ffcf7a');
  return [{ x: w / 2, y: shoulder + 8, r: 10, color: '#ffb860' }];
}

/** Roadside chrome diner with a tall neon sign. */
export function diner(ctx: Ctx2D, w: number, h: number): Emitter[] {
  const bodyTop = h - 40;
  rect(ctx, 6, bodyTop, w - 12, 40, '#c8ccd8');
  for (let y = bodyTop + 3; y < h - 4; y += 3) hline(ctx, 6, w - 7, y, '#a4a8b8');
  rect(ctx, 4, bodyTop - 4, w - 8, 5, '#8a1e2a');
  rect(ctx, 6, bodyTop + 6, w - 12, 14, '#2a2030');
  for (let x = 9; x < w - 10; x += 12) rect(ctx, x, bodyTop + 7, 10, 12, '#ffe0a0');
  rect(ctx, 6, bodyTop + 24, w - 12, 3, '#d02838');
  rect(ctx, w - 24, bodyTop + 20, 12, 20, '#2a2030');
  // Sign on a pole.
  rect(ctx, 20, 30, 4, bodyTop - 30, '#5a5a66');
  const label = pixelText('DINER', 16, '#ffffff');
  rect(ctx, 2, 6, label.width + 14, 26, '#1a1428');
  rect(ctx, 2, 6, label.width + 14, 2, '#ff4f6a');
  rect(ctx, 2, 30, label.width + 14, 2, '#ff4f6a');
  blit(ctx, pixelText('DINER', 16, '#ff4f6a'), 10 + label.width / 2, 11);
  blit(ctx, label, 9 + label.width / 2, 10);
  rect(ctx, 6, 36, 26, 10, '#1a1428');
  blit(ctx, pixelText('OPEN', 8, '#4ff0c0'), 19, 37);
  return [
    { x: 9 + label.width / 2, y: 19, r: 22, color: '#ff4f6a' },
    { x: 19, y: 41, r: 8, color: '#4ff0c0' },
    { x: w / 2, y: bodyTop + 13, r: 26, color: '#ffcf7a' },
  ];
}

export function flagpole(ctx: Ctx2D, w: number, h: number): void {
  rect(ctx, 3, 2, 2, h - 2, '#d8d8e0');
  rect(ctx, 2, 0, 4, 3, '#e0c060');
  const fx = 5;
  const fw = w - 6;
  for (let r = 0; r < 13; r++) {
    for (let x = 0; x < fw; x++) {
      const wave = Math.round(Math.sin(x * 0.25) * 1.2);
      rect(ctx, fx + x, 4 + r * 2 + wave, 1, 2, r % 2 === 0 ? '#c8242c' : '#f4f0e6');
    }
  }
  for (let x = 0; x < Math.round(fw * 0.45); x++) {
    const wave = Math.round(Math.sin(x * 0.25) * 1.2);
    rect(ctx, fx + x, 4 + wave, 1, 14, '#1f2a6a');
    if (x % 3 === 1) for (let y = 6; y < 17; y += 3) rect(ctx, fx + x, y + wave, 1, 1, '#ffffff');
  }
}

/** Red-brick collegiate hall with white trim and lit windows. */
export function campusHall(ctx: Ctx2D, w: number, h: number, seed: number): Emitter[] {
  const rng = createRng(seed);
  const top = 22;
  rect(ctx, 0, top, w, h - top, '#8a3a2e');
  for (let y = top + 2; y < h; y += 3) for (let x = (y % 6) * 2; x < w; x += 8) rect(ctx, x, y, 1, 1, '#6e2a22');
  rect(ctx, 0, top, w, 4, '#efe6d2');
  // Pediment over a columned entrance.
  for (let y = 4; y < top; y++) {
    const half = Math.round(((y - 4) / (top - 4)) * 40);
    hline(ctx, w / 2 - half, w / 2 + half, y, y === top - 1 ? '#efe6d2' : '#d8cdb6');
  }
  windowGrid(ctx, 6, top + 10, w - 6, h - 14, 6, 9, ['#ffe2a0', '#ffd08a'], '#2a1e22', rng, 0.55);
  rect(ctx, w / 2 - 30, top + 4, 60, h - top - 4, '#8a3a2e');
  for (let x = w / 2 - 28; x < w / 2 + 28; x += 10) {
    rect(ctx, x, top + 6, 5, h - top - 6, '#f4ecdc');
    rect(ctx, x + 4, top + 6, 1, h - top - 6, '#c8bea8');
  }
  rect(ctx, w / 2 - 8, h - 20, 16, 20, '#ffd28a');
  // Clock cupola.
  rect(ctx, w / 2 - 6, 0, 12, 6, '#efe6d2');
  disc(ctx, w / 2, 12, 3, '#fff4d8');
  return [
    { x: w / 2, y: h - 10, r: 22, color: '#ffcf7a' },
    { x: w / 2, y: 12, r: 6, color: '#fff4d8' },
  ];
}

/** Low stone monument sign with two lines of text. */
export function monumentSign(ctx: Ctx2D, w: number, h: number, lines: [string, string], face: string, text: string, accent: string): Emitter[] {
  rect(ctx, 0, 6, w, h - 6, '#8a8478');
  rect(ctx, 0, 6, w, 2, '#c8c0b0');
  for (let y = 10; y < h; y += 6) for (let x = (y % 12) * 2; x < w; x += 14) rect(ctx, x, y, 12, 1, '#6e685e');
  rect(ctx, 6, 0, w - 12, h - 12, face);
  rect(ctx, 6, 0, w - 12, 2, accent);
  blit(ctx, pixelText(lines[0], 14, text), w / 2, 4);
  blit(ctx, pixelText(lines[1], 8, accent), w / 2, 22);
  return [{ x: w / 2, y: 14, r: 20, color: '#ffe8b0' }];
}

/** Classic East-End lighthouse: a white tower with one broad brown band, on a grassy bluff. */
export function lighthouse(ctx: Ctx2D, w: number, h: number): Emitter[] {
  const cx = Math.floor(w / 2);
  // Bluff.
  for (let y = h - 34; y < h; y++) {
    const t = (y - (h - 34)) / 34;
    const half = Math.round(w * 0.3 + t * w * 0.2);
    hline(ctx, cx - half, cx + half, y, t < 0.15 ? '#6e8a3a' : t < 0.4 ? '#a8885a' : '#8a6a44');
  }
  // Keeper's house.
  rect(ctx, cx + 14, h - 58, 40, 24, '#f4ecdc');
  for (let y = h - 70; y < h - 58; y++) hline(ctx, cx + 12 + (y - (h - 70)) * 0, cx + 56, y, '#5a3a30');
  rect(ctx, cx + 20, h - 52, 7, 8, '#ffd28a');
  rect(ctx, cx + 38, h - 52, 7, 8, '#ffd28a');
  // Tower.
  const top = 34;
  const base = h - 34;
  for (let y = top; y < base; y++) {
    const t = (y - top) / (base - top);
    const half = Math.round(9 + t * 7);
    const band = t > 0.36 && t < 0.62;
    hline(ctx, cx - half, cx + half, y, band ? '#7a4a2e' : '#f6f0e4');
    hline(ctx, cx + Math.round(half * 0.4), cx + half, y, band ? '#5e3622' : '#d8d0c0');
  }
  for (const y of [top + 22, top + 56, top + 96]) rect(ctx, cx - 2, y, 4, 6, '#2a2a34');
  // Gallery, lantern room and cap.
  rect(ctx, cx - 13, top - 2, 26, 3, '#1e1e26');
  for (let x = cx - 12; x <= cx + 11; x += 3) rect(ctx, x, top - 6, 1, 4, '#1e1e26');
  rect(ctx, cx - 7, top - 18, 14, 14, '#1e1e26');
  rect(ctx, cx - 5, top - 16, 10, 10, '#fff2b0');
  for (let y = top - 26; y < top - 18; y++) hline(ctx, cx - (y - (top - 27)), cx + (y - (top - 27)), y, '#1e1e26');
  rect(ctx, cx, top - 30, 1, 4, '#1e1e26');
  return [
    { x: cx, y: top - 11, r: 30, color: '#fff2b0' },
    { x: cx + 24, y: h - 48, r: 8, color: '#ffcf7a' },
  ];
}

/** Big illuminated block letters on a plinth. */
export function letterSign(ctx: Ctx2D, w: number, h: number, word: string, colors: string[]): Emitter[] {
  rect(ctx, 0, h - 10, w, 10, '#1a2226');
  rect(ctx, 0, h - 10, w, 1, '#3a4a50');
  const em: Emitter[] = [];
  const letters = word.split('');
  const cw = Math.floor(w / letters.length);
  letters.forEach((ch, i) => {
    const color = colors[i % colors.length];
    const x = i * cw + cw / 2;
    blit(ctx, pixelText(ch, h - 8, mix(color, '#000000', 0.55)), x + 2, -2);
    blit(ctx, pixelText(ch, h - 8, '#f4fbff'), x, -4);
    const glow = pixelText(ch, h - 8, color);
    ctx.globalAlpha = 0.55;
    blit(ctx, glow, x, -4);
    ctx.globalAlpha = 1;
    em.push({ x, y: h * 0.45, r: cw * 0.7, color });
  });
  return em;
}

/** Sandstone capitol with a colonnade, drum and dome. */
export function capitol(ctx: Ctx2D, w: number, h: number): Emitter[] {
  const cx = Math.floor(w / 2);
  const stone = '#e8dcc0';
  const shade = '#b8a888';
  const baseTop = h - 62;
  // Wings.
  rect(ctx, 0, baseTop + 10, w, h - baseTop - 10, stone);
  rect(ctx, 0, baseTop + 10, w, 2, '#fff6e0');
  for (let x = 6; x < w - 6; x += 9) {
    if (Math.abs(x - cx) < 40) continue;
    rect(ctx, x, baseTop + 18, 5, 10, '#ffd48a');
    rect(ctx, x, baseTop + 34, 5, 10, '#ffd48a');
  }
  // Portico.
  for (let y = baseTop - 8; y < baseTop + 10; y++) {
    const half = Math.round(((y - (baseTop - 8)) / 18) * 42);
    hline(ctx, cx - half, cx + half, y, y === baseTop + 9 ? '#fff6e0' : stone);
  }
  rect(ctx, cx - 40, baseTop + 10, 80, h - baseTop - 10, mix(stone, '#000000', 0.18));
  for (let x = cx - 38; x < cx + 38; x += 9) {
    rect(ctx, x, baseTop + 12, 5, h - baseTop - 18, '#fff6e0');
    rect(ctx, x + 4, baseTop + 12, 1, h - baseTop - 18, shade);
  }
  rect(ctx, cx - 44, h - 6, 88, 6, shade);
  // Drum, dome and lantern.
  const drumTop = baseTop - 40;
  rect(ctx, cx - 26, drumTop, 52, 32, stone);
  for (let x = cx - 24; x < cx + 24; x += 6) {
    rect(ctx, x, drumTop + 4, 2, 26, '#fff6e0');
    rect(ctx, x + 3, drumTop + 8, 2, 14, '#ffd48a');
  }
  rect(ctx, cx - 28, drumTop - 2, 56, 3, '#fff6e0');
  for (let r = 0; r < 26; r++) {
    const half = Math.round(Math.sqrt(1 - (r / 26) ** 2) * 26);
    hline(ctx, cx - half, cx + half, drumTop - 3 - r, r % 4 === 0 ? shade : stone);
    hline(ctx, cx + Math.round(half * 0.45), cx + half, drumTop - 3 - r, shade);
  }
  rect(ctx, cx - 5, drumTop - 40, 10, 12, stone);
  for (let x = cx - 4; x < cx + 4; x += 3) rect(ctx, x, drumTop - 38, 2, 8, '#ffd48a');
  rect(ctx, cx - 1, drumTop - 50, 2, 10, shade);
  disc(ctx, cx, drumTop - 51, 2, '#e0c060');
  return [
    { x: cx, y: drumTop - 34, r: 14, color: '#ffd48a' },
    { x: cx, y: drumTop + 15, r: 32, color: '#ffd48a' },
    { x: cx, y: h - 20, r: 40, color: '#ffc870' },
  ];
}

export function waterTower(ctx: Ctx2D, w: number, h: number): void {
  const cx = Math.floor(w / 2);
  const tankBottom = 46;
  for (const lx of [8, w - 10]) for (let y = tankBottom; y < h; y++) rect(ctx, Math.round(lx + ((cx - lx) * (y - tankBottom)) / (h * 4)), y, 2, 1, '#8a8a92');
  for (let y = tankBottom + 10; y < h; y += 16) hline(ctx, 10, w - 11, y, '#6e6e78');
  rect(ctx, cx - 1, tankBottom, 2, h - tankBottom, '#8a8a92');
  rect(ctx, 4, 14, w - 8, tankBottom - 14, '#c8ccd4');
  rect(ctx, 4, 14, 3, tankBottom - 14, '#e8ecf2');
  rect(ctx, w - 12, 14, 8, tankBottom - 14, '#a0a4b0');
  for (let r = 0; r < 10; r++) hline(ctx, cx - (r * (w / 2 - 4)) / 10, cx + (r * (w / 2 - 4)) / 10, 4 + r, '#b4b8c4');
  rect(ctx, 4, tankBottom - 2, w - 8, 3, '#8a8a92');
}

export function grainSilo(ctx: Ctx2D, w: number, h: number): void {
  const sw = Math.round(w * 0.55);
  for (let r = 0; r < 10; r++) {
    const half = Math.round(Math.sqrt(1 - ((9 - r) / 10) ** 2) * (sw / 2));
    hline(ctx, sw / 2 - half, sw / 2 + half, r, '#b8bcc4');
  }
  rect(ctx, 0, 10, sw, h - 10, '#d8d4cc');
  for (let y = 14; y < h; y += 6) hline(ctx, 0, sw - 1, y, '#b4aea2');
  rect(ctx, sw - 6, 10, 6, h - 10, '#aaa498');
  rect(ctx, sw, h - 50, w - sw, 50, '#a8282a');
  for (let y = h - 50; y < h - 40; y++) hline(ctx, sw, w - 1 - (y - (h - 50)), y, '#5a3a30');
  rect(ctx, sw + 6, h - 30, 12, 30, '#8a1e22');
}

/** Long, low modern campus with glass bands and gold circuit-trace accents (no branding). */
export function techCampus(ctx: Ctx2D, w: number, h: number, seed: number): Emitter[] {
  const rng = createRng(seed);
  const top = 26;
  rect(ctx, 20, 10, 80, top - 10, '#3a4450');
  rect(ctx, 20, 10, 80, 2, '#8a9aa8');
  rect(ctx, 0, top, w, h - top, '#46505c');
  rect(ctx, 0, top, w, 3, '#c8d4dc');
  for (let y = top + 8; y < h - 18; y += 12) {
    rect(ctx, 4, y, w - 8, 7, '#1a2a3a');
    windowGrid(ctx, 6, y + 1, w - 8, y + 5, 5, 5, ['#9fd8ff', '#ffe2a8', '#c8f0ff'], '#22364a', rng, 0.55);
  }
  // Circuit traces running across the facade.
  const gold = '#e0b048';
  for (let k = 0; k < 7; k++) {
    let x = Math.floor(rng() * (w - 60));
    let y = top + 6 + Math.floor(rng() * 4) * 12;
    const len = 30 + Math.floor(rng() * 60);
    for (let s = 0; s < len; s++) {
      rect(ctx, x, y, 1, 1, gold);
      if (s % 14 === 13 && y + 12 < h - 20) {
        for (let d = 0; d < 12; d++) rect(ctx, x, y + d, 1, 1, gold);
        y += 12;
      }
      x++;
    }
    rect(ctx, x - 1, y - 1, 3, 3, gold);
  }
  // Lobby.
  rect(ctx, w / 2 - 34, h - 22, 68, 22, '#bfe6ff');
  for (let x = w / 2 - 32; x < w / 2 + 32; x += 8) rect(ctx, x, h - 22, 1, 22, '#5a7a90');
  rect(ctx, w / 2 - 40, h - 25, 80, 3, '#c8d4dc');
  return [
    { x: w / 2, y: h - 12, r: 34, color: '#bfe6ff' },
    { x: 60, y: 18, r: 8, color: '#ff4060' },
  ];
}

/** Modern glass office building with a "STUDIO B" name band (no logos). */
export function studioBuilding(ctx: Ctx2D, w: number, h: number, seed: number, name: string): Emitter[] {
  const rng = createRng(seed);
  const top = 20;
  // Main glass volume.
  rect(ctx, 0, top, w, h - top, '#2a4a5a');
  for (let y = top + 4; y < h - 26; y += 9) {
    rect(ctx, 0, y, w, 1, '#7aa0b4');
    windowGrid(ctx, 3, y + 2, w - 3, y + 7, 7, 5, ['#bfe6ff', '#9fd0e8', '#ffe8b8', '#d8f4ff'], '#2c5062', rng, 0.85);
  }
  // Wood-clad accent fins.
  for (let x = 10; x < w; x += 34) rect(ctx, x, top, 4, h - top - 26, '#8a6a4a');
  // Rooftop.
  rect(ctx, 30, top - 8, w - 60, 8, '#2a3a44');
  rect(ctx, 0, top - 2, w, 3, '#b8ccd4');
  // Name band.
  const label = pixelText(name, 16, '#ffffff');
  rect(ctx, w / 2 - label.width / 2 - 10, top + 6, label.width + 20, 22, '#0e1a22');
  rect(ctx, w / 2 - label.width / 2 - 10, top + 26, label.width + 20, 2, '#4ff0d0');
  blit(ctx, pixelText(name, 16, '#4ff0d0'), w / 2 + 1, top + 10);
  blit(ctx, label, w / 2, top + 9);
  // Entrance canopy.
  rect(ctx, w / 2 - 40, h - 26, 80, 26, '#d8f4ff');
  for (let x = w / 2 - 38; x < w / 2 + 38; x += 8) rect(ctx, x, h - 26, 1, 26, '#6a8a98');
  rect(ctx, w / 2 - 50, h - 30, 100, 4, '#c8d8e0');
  return [
    { x: w / 2, y: top + 17, r: 46, color: '#4ff0d0' },
    { x: w / 2, y: h - 13, r: 50, color: '#d8f4ff' },
    { x: w * 0.2, y: h * 0.55, r: 40, color: '#9fd0e8' },
    { x: w * 0.8, y: h * 0.55, r: 40, color: '#ffe8b8' },
  ];
}

/** Green highway guide sign on two posts, with an optional arrow. */
export function highwaySign(ctx: Ctx2D, w: number, h: number, lines: [string, string], arrow: 'left' | 'right' | 'up' | null): Emitter[] {
  rect(ctx, 14, 40, 4, h - 40, '#7a7a86');
  rect(ctx, w - 18, 40, 4, h - 40, '#7a7a86');
  rect(ctx, 0, 0, w, 44, '#ffffff');
  rect(ctx, 2, 2, w - 4, 40, '#1f6b46');
  blit(ctx, pixelText(lines[0], 14, '#ffffff'), w / 2, 4);
  blit(ctx, pixelText(lines[1], 10, '#e6f4ea'), w / 2, 24);
  if (arrow) {
    const ax = arrow === 'left' ? 12 : arrow === 'right' ? w - 12 : w - 14;
    const ay = 22;
    if (arrow === 'up') {
      rect(ctx, ax - 1, ay - 4, 3, 14, '#ffffff');
      for (let k = 0; k < 5; k++) hline(ctx, ax - k, ax + k + 1, ay - 9 + k, '#ffffff');
    } else {
      const dir = arrow === 'left' ? 1 : -1;
      rect(ctx, Math.min(ax, ax + dir * 10), ay - 1, 10, 3, '#ffffff');
      for (let k = 0; k < 5; k++) rect(ctx, ax + dir * k, ay - k, 1, k * 2 + 1, '#ffffff');
    }
  }
  return [];
}

/** Low floating-bridge pontoon edge: concrete barrier with lamps. */
export function barrier(ctx: Ctx2D, w: number, h: number): void {
  rect(ctx, 0, 2, w, h - 2, '#8a8e98');
  rect(ctx, 0, 2, w, 2, '#c8ccd8');
  rect(ctx, 0, h - 3, w, 3, '#5a5e68');
  for (let x = 4; x < w; x += 12) rect(ctx, x, 6, 6, 2, '#ffd86a');
}

/** Tall tapered evergreen (Douglas fir style) for the Pacific Northwest and Ontario. */
export const FIR_COLORS = { base: '#1e3a32', dark: '#11251f', light: '#2f5a48', rim: '#6aa8a0' };
export const PINE_TO_COLORS = { base: '#16302e', dark: '#0c1e1e', light: '#244a46', rim: '#3fd0b0' };
