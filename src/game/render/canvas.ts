export type Ctx2D = CanvasRenderingContext2D;

export function makeCanvas(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.ceil(w));
  c.height = Math.max(1, Math.ceil(h));
  return c;
}

export function ctx2d(c: HTMLCanvasElement): Ctx2D {
  const ctx = c.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D is not available');
  ctx.imageSmoothingEnabled = false;
  return ctx;
}

/** Horizontal pixel run [x0, x1] inclusive on row y. */
export function hline(ctx: Ctx2D, x0: number, x1: number, y: number, color: string): void {
  if (x1 < x0) return;
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x0), Math.round(y), Math.round(x1) - Math.round(x0) + 1, 1);
}

export function rect(ctx: Ctx2D, x: number, y: number, w: number, h: number, color: string): void {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

/** Filled pixel disc. */
export function disc(ctx: Ctx2D, cx: number, cy: number, r: number, color: string): void {
  ctx.fillStyle = color;
  for (let y = -r; y <= r; y++) {
    const half = Math.floor(Math.sqrt(r * r - y * y));
    ctx.fillRect(Math.round(cx - half), Math.round(cy + y), half * 2 + 1, 1);
  }
}

/**
 * Crisp pixel text: renders with the system monospace font, then thresholds alpha so the
 * glyphs have hard pixel edges.
 */
export function pixelText(text: string, size: number, color: string, weight = 'bold'): HTMLCanvasElement {
  const probe = ctx2d(makeCanvas(4, 4));
  const font = `${weight} ${size}px "Courier New", ui-monospace, monospace`;
  probe.font = font;
  const w = Math.ceil(probe.measureText(text).width) + 2;
  const h = Math.ceil(size * 1.25);
  const c = makeCanvas(w, h);
  const ctx = ctx2d(c);
  ctx.font = font;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(text, 1, h / 2 + 1);
  const img = ctx.getImageData(0, 0, c.width, c.height);
  const d = img.data;
  for (let i = 3; i < d.length; i += 4) d[i] = d[i] > 110 ? 255 : 0;
  ctx.putImageData(img, 0, 0);
  return c;
}

export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

/** Mix two #rrggbb colors. */
export function mix(a: string, b: string, t: number): string {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const r = Math.round(lerp((pa >> 16) & 255, (pb >> 16) & 255, t));
  const g = Math.round(lerp((pa >> 8) & 255, (pb >> 8) & 255, t));
  const bl = Math.round(lerp(pa & 255, pb & 255, t));
  return `#${((1 << 24) | (r << 16) | (g << 8) | bl).toString(16).slice(1)}`;
}
