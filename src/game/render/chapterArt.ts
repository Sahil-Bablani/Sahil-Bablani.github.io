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

/** 4x4 rounded "oval" window. */
function oval(ctx: Ctx2D, x: number, y: number, color: string): void {
  rect(ctx, x + 1, y, 2, 1, color);
  rect(ctx, x, y + 1, 4, 2, color);
  rect(ctx, x + 1, y + 3, 2, 1, color);
}

/**
 * Stony Brook's hilltop hospital and Health Sciences Center, as seen from the road:
 * a stepped podium in the hillside, two round-cornered concrete towers with oval
 * windows (some grouped into a cross), two faceted dark-glass patient towers, and
 * skybridges between them. A stylized impression, with no signage or logos.
 */
export function sbuHospital(ctx: Ctx2D, w: number, h: number): Emitter[] {
  const rng = createRng(137);
  const concrete = '#d8cab0';
  const shade = '#a8987c';
  const dark = '#5a4e42';
  const rim = '#fff0c8';
  const lit = '#ffd890';
  const em: Emitter[] = [];
  const podTop = h - 74;

  const concreteTower = (x0: number, x1: number, top: number) => {
    const tw = x1 - x0;
    rect(ctx, x0, top + 3, tw, podTop - top, concrete);
    rect(ctx, x0 + 3, top, tw - 6, 3, concrete);
    rect(ctx, x0 + 1, top + 1, tw - 2, 2, concrete);
    rect(ctx, x0 + 3, top, tw - 6, 1, rim);
    rect(ctx, x1 - Math.round(tw * 0.32), top + 2, Math.round(tw * 0.32), podTop - top - 2, shade);
    // Rooftop plant.
    rect(ctx, x0 + 8, top - 6, tw - 16, 6, shade);
    rect(ctx, x0 + 8, top - 6, tw - 16, 1, rim);
    // Oval windows, with a lit cross near the top.
    const cols = Math.floor((tw - 6) / 8);
    const left = x0 + Math.round((tw - cols * 8) / 2) + 2;
    const mid = Math.floor(cols / 2);
    for (let r = 0, y = top + 10; y < podTop - 8; r++, y += 9) {
      for (let c = 0; c < cols; c++) {
        const cross = (c === mid && r >= 1 && r <= 3) || (r === 2 && Math.abs(c - mid) === 1);
        const color = cross ? lit : rng() < 0.18 ? '#f4c27a' : dark;
        oval(ctx, left + c * 8, y, color);
      }
    }
    em.push({ x: left + mid * 8 + 2, y: top + 30, r: 12, color: lit });
    em.push({ x: (x0 + x1) / 2, y: top - 7, r: 4, color: '#ff4040' });
  };

  const hexTower = (x0: number, x1: number, top: number) => {
    const tw = x1 - x0;
    const facet = Math.round(tw * 0.22);
    rect(ctx, x0, top + 4, facet, podTop - top - 4, '#5a6a7c');
    rect(ctx, x0 + facet, top, tw - facet * 2, podTop - top, '#2c3644');
    rect(ctx, x1 - facet, top + 4, facet, podTop - top - 4, '#1c242e');
    rect(ctx, x0 + facet, top, tw - facet * 2, 2, rim);
    rect(ctx, x0, top + 4, facet, 1, '#c8b8a0');
    // Concrete crown and floor bands.
    rect(ctx, x0 + 2, top - 6, tw - 4, 6, concrete);
    rect(ctx, x1 - facet, top - 6, facet - 2, 6, shade);
    for (let y = top + 6; y < podTop - 2; y += 6) {
      rect(ctx, x0, y, tw, 1, '#7a8494');
      for (let x = x0 + 2; x < x1 - 2; x += 4) if (rng() < 0.22) rect(ctx, x, y + 2, 2, 2, rng() < 0.7 ? lit : '#c9ecff');
    }
    em.push({ x: (x0 + x1) / 2, y: top - 6, r: 4, color: '#ff4040' });
  };

  // The hillside.
  for (let x = 0; x < w; x++) {
    const top = h - 20 - Math.round(Math.sin((x / w) * Math.PI) * 12);
    rect(ctx, x, top, 1, h - top, x % 5 === 0 ? '#4e5e24' : '#5a6a2a');
  }
  // Stepped podium: two broad tiers with window bands.
  for (const [x0, x1, y0] of [[6, w - 6, podTop + 24], [26, w - 34, podTop]] as const) {
    rect(ctx, x0, y0, x1 - x0, h - 18 - y0, concrete);
    rect(ctx, x0, y0, x1 - x0, 1, rim);
    rect(ctx, x1 - 20, y0, 20, h - 18 - y0, shade);
    for (let y = y0 + 4; y < h - 22; y += 7) {
      rect(ctx, x0 + 2, y, x1 - x0 - 4, 3, '#4a4038');
      for (let x = x0 + 4; x < x1 - 4; x += 5) if (rng() < 0.35) rect(ctx, x, y, 3, 3, lit);
    }
  }
  // Towers, back to front: the tall academic towers and the faceted patient towers.
  concreteTower(40, 98, 46);
  concreteTower(112, 182, 20);
  hexTower(198, 244, 62);
  hexTower(254, 302, 54);
  // Skybridges.
  for (const [x0, x1, y] of [[98, 112, 74], [98, 112, 112], [182, 198, 96], [244, 254, 84], [244, 254, 120]] as const) {
    rect(ctx, x0, y, x1 - x0, 6, concrete);
    rect(ctx, x0, y + 2, x1 - x0, 2, lit);
  }
  em.push({ x: w / 2, y: podTop + 20, r: 60, color: '#ffcf7a' });
  return em;
}

/**
 * Idaho State Capitol, as it closes the view up Capitol Blvd: wide sandstone wings
 * with end pavilions, a columned central portico, a two-tier columned drum, a tall
 * dome, and a lantern topped with an eagle.
 */
export function idahoCapitol(ctx: Ctx2D, w: number, h: number): Emitter[] {
  const cx = Math.floor(w / 2);
  const stone = '#ece2ca';
  const shade = '#c2b496';
  const deep = '#9c8e72';
  const trim = '#fffaec';
  const glow = '#ffd48a';
  const columns = (x0: number, x1: number, y0: number, y1: number, step: number, cw: number) => {
    rect(ctx, x0, y0, x1 - x0, y1 - y0, deep);
    for (let x = x0 + 1; x + cw <= x1; x += step) {
      rect(ctx, x, y0, cw, y1 - y0, trim);
      rect(ctx, x + cw - 1, y0, 1, y1 - y0, shade);
    }
  };
  const ground = h - 8;
  // Lawn and steps.
  rect(ctx, 0, ground, w, 8, '#6a8a3a');
  for (let k = 0; k < 6; k++) rect(ctx, cx - 40 - k * 3, ground - 6 + k, 80 + k * 6, 1, k % 2 ? shade : trim);
  // Wings with end pavilions.
  const wingTop = ground - 52;
  rect(ctx, 6, wingTop, w - 12, ground - wingTop, stone);
  rect(ctx, 6, wingTop, w - 12, 3, trim);
  rect(ctx, 6, wingTop + 3, w - 12, 2, shade);
  for (let x = 12; x < w - 12; x += 10) {
    if (Math.abs(x - cx) < 52) continue;
    rect(ctx, x, wingTop + 10, 5, 12, glow);
    rect(ctx, x, wingTop + 28, 5, 12, '#f0c070');
    rect(ctx, x + 7, wingTop + 8, 1, ground - wingTop - 10, shade);
  }
  for (const px of [6, w - 50]) {
    rect(ctx, px, wingTop - 6, 44, ground - wingTop + 6, stone);
    rect(ctx, px, wingTop - 6, 44, 2, trim);
    columns(px + 6, px + 38, wingTop + 2, ground - 4, 8, 4);
  }
  // Central block and portico with pediment.
  const blockTop = wingTop - 16;
  rect(ctx, cx - 56, blockTop, 112, ground - blockTop, stone);
  rect(ctx, cx - 56, blockTop, 112, 2, trim);
  const porticoTop = blockTop + 14;
  for (let y = blockTop - 6; y < porticoTop; y++) {
    const half = Math.round(((y - (blockTop - 6)) / (porticoTop - blockTop + 6)) * 46);
    hline(ctx, cx - half, cx + half, y, y === porticoTop - 1 ? trim : stone);
  }
  rect(ctx, cx - 46, porticoTop, 92, 4, trim);
  columns(cx - 44, cx + 44, porticoTop + 4, ground - 6, 11, 6);
  // Two-tier drum.
  const drumTop = blockTop - 46;
  rect(ctx, cx - 36, drumTop + 22, 72, 26, stone);
  rect(ctx, cx - 38, drumTop + 20, 76, 3, trim);
  columns(cx - 34, cx + 34, drumTop + 24, drumTop + 46, 6, 3);
  rect(ctx, cx - 30, drumTop, 60, 20, stone);
  rect(ctx, cx - 32, drumTop - 2, 64, 3, trim);
  for (let x = cx - 26; x < cx + 26; x += 8) rect(ctx, x, drumTop + 6, 4, 9, glow);
  rect(ctx, cx + 14, drumTop, 16, 20, shade);
  // Tall dome with ribs.
  const R = 30;
  const H = 40;
  for (let r = 0; r < H; r++) {
    const half = Math.round(Math.sqrt(1 - (r / H) ** 2) * R);
    const y = drumTop - 3 - r;
    hline(ctx, cx - half, cx + half, y, stone);
    hline(ctx, cx + Math.round(half * 0.4), cx + half, y, shade);
    for (let k = -2; k <= 2; k++) rect(ctx, cx + Math.round((half * k) / 3), y, 1, 1, k > 0 ? deep : shade);
  }
  // Lantern and eagle.
  const lanternTop = drumTop - 3 - H - 14;
  rect(ctx, cx - 7, lanternTop, 14, 15, stone);
  for (let x = cx - 6; x < cx + 6; x += 3) rect(ctx, x, lanternTop + 3, 2, 10, glow);
  for (let r = 0; r < 6; r++) hline(ctx, cx - 6 + r, cx + 6 - r, lanternTop - 1 - r, r === 0 ? trim : stone);
  rect(ctx, cx - 1, lanternTop - 10, 2, 4, deep);
  rect(ctx, cx - 4, lanternTop - 12, 8, 2, '#6a5a3a');
  rect(ctx, cx - 1, lanternTop - 14, 2, 2, '#6a5a3a');
  return [
    { x: cx, y: lanternTop + 7, r: 12, color: glow },
    { x: cx, y: drumTop + 10, r: 34, color: glow },
    { x: cx, y: ground - 20, r: 48, color: '#ffc870' },
  ];
}

/** Tunnel portal under a planted lid, opening straight onto the floating bridge (stylized relief panels, generic motifs). */
export function tunnelPortal(ctx: Ctx2D, w: number, h: number): Emitter[] {
  const wall = '#5e646e';
  const light = '#8a909c';
  const em: Emitter[] = [];
  const side = 70;
  const cx = w / 2;
  const span = cx - side;
  for (let x = 0; x < w; x++) {
    const t = (x - cx) / span;
    const archTop = Math.abs(t) >= 1 ? h : Math.round(96 - Math.sqrt(1 - t * t) * 40);
    rect(ctx, x, 30, 1, archTop - 30, wall);
    if (Math.abs(t) < 1) {
      rect(ctx, x, archTop - 4, 1, 4, light);
      if (x % 26 === 0) {
        rect(ctx, x - 2, archTop - 1, 5, 2, '#ffd27a');
        em.push({ x, y: archTop + 1, r: 10, color: '#ffbf5a' });
      }
    }
  }
  // Parapet and planted lid.
  rect(ctx, 0, 28, w, 4, light);
  for (let x = 0; x < w; x += 6) {
    const top = 12 + Math.round(Math.sin(x * 0.37) * 4 + Math.sin(x * 0.11) * 4);
    rect(ctx, x, top, 6, 28 - top, x % 12 ? '#1e3a32' : '#2f5a48');
  }
  // Relief panels on the abutments.
  for (const px of [10, w - side + 10]) {
    rect(ctx, px, 44, side - 20, h - 56, '#6a707a');
    rect(ctx, px, 44, side - 20, 1, light);
    for (let k = 0; k < 4; k++) {
      const y = 52 + k * 22;
      for (let r = 0; r < 6; r++) hline(ctx, px + 10 + r * 2, px + side - 30 - r * 2, y + r, r % 2 ? '#4e545e' : light);
      disc(ctx, px + (side - 20) / 2, y + 14, 3, '#7a808c');
    }
  }
  // Name plate.
  const label = pixelText('MT BAKER TUNNEL', 8, '#e8ecf4');
  rect(ctx, cx - label.width / 2 - 6, 34, label.width + 12, 14, '#2a2e36');
  blit(ctx, label, cx, 37);
  return em;
}

/** The parallel floating-bridge deck seen across the water: low concrete pontoons with lamps. */
export function pontoonDeck(ctx: Ctx2D, w: number, h: number): Emitter[] {
  const em: Emitter[] = [];
  rect(ctx, 0, h - 12, w, 8, '#6a707a');
  rect(ctx, 0, h - 12, w, 1, '#a8b0bc');
  rect(ctx, 0, h - 4, w, 4, '#2a3038');
  for (let x = 6; x < w; x += 40) {
    rect(ctx, x, 2, 2, h - 14, '#8a909c');
    rect(ctx, x - 2, 2, 6, 2, '#ffd27a');
    em.push({ x: x + 1, y: 3, r: 8, color: '#ffbf5a' });
  }
  for (let x = 14; x < w; x += 23) rect(ctx, x, h - 15, 3, 2, x % 2 ? '#ff4a4a' : '#fff4d8');
  return em;
}

/** Green guide sign with an Interstate shield (public highway marker) and two lines. */
export function interstateSign(ctx: Ctx2D, w: number, h: number, route: string, lines: [string, string]): Emitter[] {
  rect(ctx, 16, 50, 4, h - 50, '#7a7a86');
  rect(ctx, w - 20, 50, 4, h - 50, '#7a7a86');
  rect(ctx, 0, 0, w, 54, '#ffffff');
  rect(ctx, 2, 2, w - 4, 50, '#1f6b46');
  // Shield.
  const sx = 8;
  const sw = 38;
  for (let y = 0; y < 42; y++) {
    const inset = y < 30 ? 0 : Math.round(((y - 30) / 12) ** 1.4 * 16);
    const dip = y < 3 ? Math.round(Math.sin(Math.PI * 0.5) * 2) : 0;
    hline(ctx, sx + inset, sx + sw - inset, 6 + y, '#ffffff');
    if (y > 1 && y < 40) hline(ctx, sx + inset + 2, sx + sw - inset - 2, 6 + y, y < 12 ? '#c8283a' : '#1e4aa8');
    if (dip && y === 0) hline(ctx, sx + 14, sx + 24, 6, '#1f6b46');
  }
  blit(ctx, pixelText(route, 16, '#ffffff'), sx + sw / 2, 20);
  blit(ctx, pixelText(lines[0], 14, '#ffffff'), (sx + sw + w) / 2, 8);
  blit(ctx, pixelText(lines[1], 10, '#e6f4ea'), (sx + sw + w) / 2, 30);
  return [];
}

/** A red roadside gate sign: "ACCESS DENIED" over a striped barrier arm, with warning lamps. */
export function accessDenied(ctx: Ctx2D, w: number, h: number): Emitter[] {
  for (const px of [10, w - 16]) {
    rect(ctx, px, 30, 6, h - 30, '#3a3a44');
    rect(ctx, px, 30, 2, h - 30, '#6a6a78');
  }
  rect(ctx, 0, 0, w, 40, '#ffffff');
  rect(ctx, 2, 2, w - 4, 36, '#c81e2a');
  rect(ctx, 2, 2, w - 4, 2, '#ff6a6a');
  blit(ctx, pixelText('ACCESS DENIED', 14, '#ffffff'), w / 2, 12);
  // Barrier arm.
  const armY = h - 26;
  for (let x = 4; x < w - 4; x += 12) rect(ctx, x, armY, 12, 6, (x / 12) % 2 < 1 ? '#ffffff' : '#d42a2a');
  rect(ctx, 4, armY + 6, w - 8, 1, '#5a1a1a');
  // Warning lamps.
  for (const lx of [4, w - 10]) {
    rect(ctx, lx, 42, 6, 6, '#ff3030');
    rect(ctx, lx + 1, 43, 2, 2, '#ffd0d0');
  }
  return [
    { x: 7, y: 45, r: 10, color: '#ff3030' },
    { x: w - 7, y: 45, r: 10, color: '#ff3030' },
    { x: w / 2, y: 20, r: 34, color: '#ff4a4a' },
  ];
}
