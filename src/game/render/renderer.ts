import {
  CAMERA_DEPTH,
  CAMERA_HEIGHT,
  DRAW_DISTANCE,
  FOG_DENSITY,
  LANES,
  MAX_SPEED,
  PLAYER_Z,
  ROAD_WIDTH,
  SEGMENT_LENGTH,
  SPRITE_SCALE,
  VIEW_H,
  VIEW_W,
} from '../constants';
import type { Phase } from '../gameState';
import { findSegment, interpolate, percentRemaining, type Point, type Segment } from '../road';
import type { World } from '../sim';
import { SPRITE_META } from '../spriteMeta';
import type { ParticleKind, StageDef } from '../stages/types';
import { HORIZON_Y, LAYER_W, buildBackdrop, buildSky, buildStars, buildSun, drawLayer, type BackdropArt, type Star } from './backdrop';
import { ctx2d, makeCanvas, type Ctx2D } from './canvas';
import { buildSprites, type SpriteArt, type SpriteBank } from './spriteArt';

export interface FrameInfo {
  phase: Phase;
  dt: number;
  reducedMotion: boolean;
  braking: boolean;
  /** 0..1 black overlay used for chapter transitions. */
  fade?: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  color: string;
  size: number;
}

const GLOW_SCALE = 4;
const PARTICLE_COLORS: Record<ParticleKind, string[]> = {
  petals: ['#ffd1e3', '#f3a6c8', '#ffffff', '#e27fae'],
  rain: ['#9fb4ff', '#b8d0e8'],
  snow: ['#ffffff', '#dff4f0', '#c8e8e0'],
  leaves: ['#e8842a', '#c4561c', '#ffc25a', '#a8262c'],
  dust: ['#e8c890', '#d8a870', '#f4dcb0'],
};

interface StageArt {
  bank: SpriteBank;
  sky: HTMLCanvasElement;
  sun: HTMLCanvasElement | null;
  stars: Star[];
  layers: BackdropArt[];
  vignette: HTMLCanvasElement;
}

const fogAt = (distance: number, density: number) => 1 / Math.exp(distance * distance * density);
const wrap = (v: number, m: number) => ((v % m) + m) % m;

function project(p: Point, camX: number, camY: number, camZ: number): void {
  p.camera.x = p.world.x - camX;
  p.camera.y = p.world.y - camY;
  p.camera.z = p.world.z - camZ;
  p.screen.scale = CAMERA_DEPTH / p.camera.z;
  p.screen.x = Math.round(VIEW_W / 2 + (p.screen.scale * p.camera.x * VIEW_W) / 2);
  p.screen.y = Math.round(VIEW_H / 2 - (p.screen.scale * p.camera.y * VIEW_H) / 2);
  p.screen.w = Math.round((p.screen.scale * ROAD_WIDTH * VIEW_W) / 2);
}

/**
 * Canvas 2D pseudo-3D renderer: sky, parallax backdrops, projected road segments,
 * scaled sprites, the player car, particles and a cheap bloom pass.
 */
export class Renderer {
  private ctx: Ctx2D;
  private glow: HTMLCanvasElement;
  private glowCtx: Ctx2D;
  private bank!: SpriteBank;
  private sky!: HTMLCanvasElement;
  private sun!: HTMLCanvasElement | null;
  private stars!: Star[];
  private layers!: BackdropArt[];
  private vignette!: HTMLCanvasElement;
  private particles: Particle[] = [];
  private effects: Particle[] = [];
  private t = 0;
  private wheel = 0;
  private stage!: StageDef;
  private cache = new Map<string, StageArt>();

  constructor(canvas: HTMLCanvasElement, stage: StageDef) {
    canvas.width = VIEW_W;
    canvas.height = VIEW_H;
    this.ctx = ctx2d(canvas);
    this.glow = makeCanvas(VIEW_W / GLOW_SCALE, VIEW_H / GLOW_SCALE);
    this.glowCtx = ctx2d(this.glow);
    this.setStage(stage);
  }

  /** Switches the scenery, palette and particles to another chapter (art is cached per chapter). */
  setStage(stage: StageDef): void {
    if (this.stage === stage) return;
    this.stage = stage;
    let art = this.cache.get(stage.id);
    if (!art) {
      const p = stage.palette;
      art = {
        bank: buildSprites({ fog: p.fog, carRim: p.carRim, gateLabels: stage.gateLabels }),
        sky: buildSky(p),
        sun: p.sun ? buildSun(p.sun) : null,
        stars: buildStars(p.stars, stage.seed),
        layers: buildBackdrop(stage.backdrop),
        vignette: this.buildVignette(p.vignette ?? 'rgba(8,4,20,0.55)'),
      };
      this.cache.set(stage.id, art);
    }
    ({ bank: this.bank, sky: this.sky, sun: this.sun, stars: this.stars, layers: this.layers, vignette: this.vignette } = art);
    this.particles = [];
    const count = stage.particles?.density ?? 0;
    for (let i = 0; i < count; i++) this.particles.push(this.spawnParticle(true, 0));
  }

  private buildVignette(color: string): HTMLCanvasElement {
    const c = makeCanvas(VIEW_W, VIEW_H);
    const ctx = ctx2d(c);
    const g = ctx.createRadialGradient(VIEW_W / 2, VIEW_H * 0.55, VIEW_H * 0.35, VIEW_W / 2, VIEW_H * 0.55, VIEW_W * 0.62);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, color);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    return c;
  }

  private addGlow(x: number, y: number, r: number, color: string, alpha = 1): void {
    const g = this.glowCtx;
    const gx = x / GLOW_SCALE;
    const gy = y / GLOW_SCALE;
    const gr = Math.max(1.2, r / GLOW_SCALE);
    if (gx < -gr || gy < -gr || gx > this.glow.width + gr || gy > this.glow.height + gr) return;
    const grad = g.createRadialGradient(gx, gy, 0, gx, gy, gr);
    grad.addColorStop(0, color);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    g.globalAlpha = Math.min(1, alpha);
    g.fillStyle = grad;
    g.fillRect(gx - gr, gy - gr, gr * 2, gr * 2);
    g.globalAlpha = 1;
  }

  private poly(x1: number, y1: number, x2: number, y2: number, x3: number, y3: number, x4: number, y4: number, color: string): void {
    const c = this.ctx;
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(x1, y1);
    c.lineTo(x2, y2);
    c.lineTo(x3, y3);
    c.lineTo(x4, y4);
    c.closePath();
    c.fill();
  }

  private drawSegment(seg: Segment): void {
    const ctx = this.ctx;
    const p = this.stage.palette;
    const i = seg.dark ? 1 : 0;
    const { x: x1, y: y1, w: w1 } = seg.p1.screen;
    const { x: x2, y: y2, w: w2 } = seg.p2.screen;
    const r1 = w1 / 7;
    const r2 = w2 / 7;

    ctx.fillStyle = seg.city ? (p.pavement ?? p.sidewalk)[i] : p.grass[i];
    ctx.fillRect(0, y2, VIEW_W, y1 - y2 + 1);

    if (seg.water) {
      const s1 = w1 * 0.18;
      const s2 = w2 * 0.18;
      if (seg.water !== 'right') {
        const e1 = x1 - w1 - r1 - s1;
        const e2 = x2 - w2 - r2 - s2;
        this.poly(0, y1 + 1, e1, y1 + 1, e2, y2, 0, y2, p.water[i]);
        this.poly(e1, y1 + 1, x1 - w1 - r1, y1 + 1, x2 - w2 - r2, y2, e2, y2, p.sidewalk[i]);
        if ((seg.index * 7 + Math.floor(this.t * 5)) % 4 === 0 && e1 > 4) {
          const gx = ((seg.index * 53) % 97) / 97;
          ctx.fillStyle = p.glint ?? '#ffb0c8';
          ctx.fillRect(Math.round(e1 * gx * 0.9), y1, Math.max(2, Math.round(w1 / 60)), 1);
        }
      }
      if (seg.water !== 'left') {
        const e1 = x1 + w1 + r1 + s1;
        const e2 = x2 + w2 + r2 + s2;
        this.poly(e1, y1 + 1, VIEW_W, y1 + 1, VIEW_W, y2, e2, y2, p.water[i]);
        this.poly(x1 + w1 + r1, y1 + 1, e1, y1 + 1, e2, y2, x2 + w2 + r2, y2, p.sidewalk[i]);
        if ((seg.index * 11 + Math.floor(this.t * 5)) % 4 === 0 && e1 < VIEW_W - 4) {
          const gx = ((seg.index * 31) % 89) / 89;
          ctx.fillStyle = p.glint ?? '#ffb0c8';
          ctx.fillRect(Math.round(e1 + (VIEW_W - e1) * gx * 0.9), y1, Math.max(2, Math.round(w1 / 60)), 1);
        }
      }
    }

    const rumble = p.rumble[i];
    this.poly(x1 - w1 - r1, y1 + 1, x1 - w1, y1 + 1, x2 - w2, y2, x2 - w2 - r2, y2, rumble);
    this.poly(x1 + w1 + r1, y1 + 1, x1 + w1, y1 + 1, x2 + w2, y2, x2 + w2 + r2, y2, rumble);

    if (seg.marker === 'start' || seg.marker === 'finish') {
      const cells = 10;
      for (let k = 0; k < cells; k++) {
        const a = k / cells;
        const b = (k + 1) / cells;
        this.poly(
          x1 - w1 + 2 * w1 * a, y1 + 1,
          x1 - w1 + 2 * w1 * b, y1 + 1,
          x2 - w2 + 2 * w2 * b, y2,
          x2 - w2 + 2 * w2 * a, y2,
          (k + (seg.dark ? 1 : 0)) % 2 ? '#f2eefc' : '#1a1630',
        );
      }
    } else {
      this.poly(x1 - w1, y1 + 1, x1 + w1, y1 + 1, x2 + w2, y2, x2 - w2, y2, seg.marker === 'milestone' ? '#ffd24f' : p.road[i]);
      if (!seg.dark) {
        const l1 = w1 / 40;
        const l2 = w2 / 40;
        const lw1 = (2 * w1) / LANES;
        const lw2 = (2 * w2) / LANES;
        for (let lane = 1; lane < LANES; lane++) {
          const lx1 = x1 - w1 + lw1 * lane;
          const lx2 = x2 - w2 + lw2 * lane;
          this.poly(lx1 - l1 / 2, y1 + 1, lx1 + l1 / 2, y1 + 1, lx2 + l2 / 2, y2, lx2 - l2 / 2, y2, p.lane);
        }
      }
    }

    if (seg.fog < 1) {
      ctx.globalAlpha = 1 - seg.fog;
      ctx.fillStyle = p.fog;
      ctx.fillRect(0, y2, VIEW_W, y1 - y2 + 1);
      ctx.globalAlpha = 1;
    }
  }

  private drawSprite(art: SpriteArt, worldScale: number, scale: number, x: number, y: number, align: number, clipY: number, fog: number): void {
    const k = ((scale * VIEW_W) / 2) * SPRITE_SCALE * ROAD_WIDTH * worldScale;
    const w = art.w * k;
    const h = art.h * k;
    if (w < 0.6 || w > VIEW_W * 8) return;
    const dx = Math.round(x + w * align);
    const dy = Math.round(y - h);
    if (dx > VIEW_W || dx + w < 0 || dy > VIEW_H) return;
    const clipH = clipY ? Math.max(0, dy + h - clipY) : 0;
    if (clipH >= h) return;
    const img = fog > 0.75 || art.fogged.length === 0 ? art.canvas : art.fogged[fog > 0.5 ? 0 : fog > 0.28 ? 1 : 2];
    const srcH = art.h - (art.h * clipH) / h;
    this.ctx.drawImage(img, 0, 0, art.w, srcH, dx, dy, Math.ceil(w), Math.ceil(h - clipH));
    for (const e of art.emitters) {
      const ey = dy + e.y * k;
      if (clipY && ey > clipY) continue;
      this.addGlow(dx + e.x * k, ey, Math.max(3, e.r * k * 1.6), e.color, 0.35 + fog * 0.65);
    }
  }

  private spawnParticle(anywhere: boolean, pct: number): Particle {
    const kind = this.stage.particles?.kind ?? 'petals';
    const fromCenter = !anywhere && pct > 0.35;
    const colors = PARTICLE_COLORS[kind];
    return {
      x: fromCenter ? VIEW_W / 2 + (Math.random() - 0.5) * 200 : Math.random() * VIEW_W,
      y: fromCenter ? VIEW_H * 0.42 + (Math.random() - 0.5) * 70 : anywhere ? Math.random() * VIEW_H : -4,
      vx: kind === 'rain' ? -20 : kind === 'dust' ? 30 + Math.random() * 30 : (Math.random() - 0.5) * 24,
      vy: kind === 'rain' ? 260 : kind === 'snow' ? 10 + Math.random() * 14 : kind === 'dust' ? 2 + Math.random() * 6 : 14 + Math.random() * 18,
      life: 0,
      max: 99,
      color: colors[Math.floor(Math.random() * colors.length)],
      size: kind === 'rain' || kind === 'dust' ? 1 : Math.random() < 0.3 ? 2 : 1,
    };
  }

  private updateParticles(dt: number, pct: number): void {
    const cx = VIEW_W / 2;
    const cy = VIEW_H * 0.42;
    const ctx = this.ctx;
    const rain = this.stage.particles?.kind === 'rain';
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      p.life += dt;
      p.x += (p.vx + Math.sin(this.t * 2 + i) * 6 + (p.x - cx) * pct * 2.2) * dt;
      p.y += (p.vy + (p.y - cy) * pct * 2.2) * dt;
      if (p.x < -6 || p.x > VIEW_W + 6 || p.y > VIEW_H + 6 || p.y < -8) this.particles[i] = this.spawnParticle(false, pct);
      const grow = 1 + Math.min(2, Math.abs(p.x - cx) / cx) * pct;
      ctx.fillStyle = p.color;
      if (rain) ctx.fillRect(Math.round(p.x), Math.round(p.y), 1, 4 + pct * 6);
      else ctx.fillRect(Math.round(p.x), Math.round(p.y), Math.round(p.size * grow + (i % 2)), Math.round(p.size * grow));
    }
  }

  private updateEffects(dt: number): void {
    const ctx = this.ctx;
    this.effects = this.effects.filter((p) => (p.life += dt) < p.max);
    for (const p of this.effects) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      const a = 1 - p.life / p.max;
      ctx.globalAlpha = a * 0.6;
      ctx.fillStyle = p.color;
      const s = Math.round(p.size * (1 + p.life * 2));
      ctx.fillRect(Math.round(p.x - s / 2), Math.round(p.y - s / 2), s, s);
    }
    ctx.globalAlpha = 1;
  }

  render(world: World, f: FrameInfo): void {
    const ctx = this.ctx;
    const dt = Math.min(0.1, f.dt);
    this.t += dt;
    const motion = !f.reducedMotion;
    const { track } = world;
    const pal = this.stage.palette;
    const v = world.vehicle;
    const pct = v.speed / MAX_SPEED;

    this.glowCtx.clearRect(0, 0, this.glow.width, this.glow.height);

    const baseSeg = findSegment(track, v.z);
    const basePercent = percentRemaining(v.z, SEGMENT_LENGTH);
    const pz = v.z + PLAYER_Z;
    const playerSeg = findSegment(track, pz);
    const playerPercent = percentRemaining(pz, SEGMENT_LENGTH);
    const playerY = interpolate(playerSeg.p1.world.y, playerSeg.p2.world.y, playerPercent);

    let camX = world.camX;
    if (f.phase === 'title') camX += motion ? Math.sin(this.t * 0.3) * 0.05 : 0;
    const shake = motion ? world.bump * 2.5 + (world.offRoad ? pct * 1.6 : 0) : 0;
    const titleYaw = f.phase === 'title' && motion ? this.t * 0.01 : 0;
    const yaw = world.yaw + titleYaw;

    ctx.save();
    ctx.translate(Math.round((Math.random() - 0.5) * shake * 2), Math.round((Math.random() - 0.5) * shake * 2));

    // Sky, stars, sun.
    ctx.drawImage(this.sky, 0, 0);
    const starOffset = yaw * 0.03 * LAYER_W;
    const [starDim, starBright, starGlow] = pal.starColors ?? ['#c9c2ff', '#ffffff', '#b9b0ff'];
    for (const s of this.stars) {
      const x = wrap(s.x - starOffset, LAYER_W);
      if (x >= VIEW_W) continue;
      const tw = motion ? 0.45 + 0.55 * Math.abs(Math.sin(this.t * 1.5 + s.phase)) : 0.8;
      ctx.globalAlpha = tw * (s.bright ? 1 : 0.6);
      ctx.fillStyle = s.bright ? starBright : starDim;
      ctx.fillRect(Math.round(x), s.y, 1, 1);
      if (s.bright && tw > 0.9) this.addGlow(x, s.y, 5, starGlow, 0.4);
    }
    ctx.globalAlpha = 1;
    if (this.sun && pal.sun) {
      const sx = wrap(VIEW_W * 0.58 - yaw * 0.08 * LAYER_W, LAYER_W);
      const sy = Math.round(HORIZON_Y * pal.sun.y);
      for (const x of [sx, sx - LAYER_W]) {
        if (x < -this.sun.width || x > VIEW_W + this.sun.width) continue;
        ctx.drawImage(this.sun, Math.round(x - this.sun.width / 2), Math.round(sy - this.sun.height / 2));
        this.addGlow(x, sy, pal.sun.radius * 3.2, pal.sun.glow, 0.85);
      }
    }
    this.addGlow(VIEW_W / 2, HORIZON_Y + 4, VIEW_W * 0.6, pal.horizonGlow ?? '#ff6a8a', 0.25);

    for (const layer of this.layers) {
      const x = drawLayer(ctx, layer, yaw);
      for (const e of layer.emitters) {
        for (const ox of [x, x + LAYER_W]) {
          const ex = ox + e.x;
          if (ex > -10 && ex < VIEW_W + 10) this.addGlow(ex, layer.y + e.y, e.r * 2.5, e.color, 0.7);
        }
      }
    }

    // Road.
    const camY = playerY + CAMERA_HEIGHT;
    const camXWorld = camX * ROAD_WIDTH;
    let maxy = VIEW_H;
    let x = 0;
    let dx = -(baseSeg.curve * basePercent);
    const segs = track.segments;
    for (let n = 0; n < DRAW_DISTANCE; n++) {
      const seg = segs[baseSeg.index + n];
      if (!seg) break;
      seg.fog = fogAt(n / DRAW_DISTANCE, FOG_DENSITY);
      seg.clip = maxy;
      project(seg.p1, camXWorld - x, camY, v.z);
      project(seg.p2, camXWorld - x - dx, camY, v.z);
      x += dx;
      dx += seg.curve;
      if (seg.p1.camera.z <= CAMERA_DEPTH || seg.p2.screen.y >= seg.p1.screen.y || seg.p2.screen.y >= maxy) continue;
      this.drawSegment(seg);
      maxy = seg.p2.screen.y;
    }

    // Sprites, traffic and the player, back to front.
    for (let n = DRAW_DISTANCE - 1; n > 0; n--) {
      const seg = segs[baseSeg.index + n];
      if (!seg || seg.p1.camera.z <= CAMERA_DEPTH) continue;
      for (const car of seg.cars) {
        const percent = percentRemaining(car.z, SEGMENT_LENGTH);
        const scale = interpolate(seg.p1.screen.scale, seg.p2.screen.scale, percent);
        const sx = interpolate(seg.p1.screen.x, seg.p2.screen.x, percent) + (scale * car.offset * ROAD_WIDTH * VIEW_W) / 2;
        const sy = interpolate(seg.p1.screen.y, seg.p2.screen.y, percent);
        this.drawSprite(this.bank.sprite(car.sprite), 1, scale, sx, sy, -0.5, seg.clip, seg.fog);
      }
      for (const s of seg.sprites) {
        const scale = seg.p1.screen.scale;
        const sx = seg.p1.screen.x + (scale * s.offset * ROAD_WIDTH * VIEW_W) / 2;
        const align = s.offset === 0 ? -0.5 : s.offset < 0 ? -1 : 0;
        this.drawSprite(this.bank.sprite(s.id), SPRITE_META[s.id].scale, scale, sx, seg.p1.screen.y, align, seg.clip, seg.fog);
      }
      if (seg === playerSeg) this.drawPlayer(world, f, playerPercent, camX, dt);
    }

    if (motion && this.particles.length) this.updateParticles(dt, pct);
    this.updateEffects(dt);

    if (motion && pct > 0.82) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1;
      ctx.globalAlpha = Math.min(0.22, (pct - 0.82) * 1.4);
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = Math.random() * Math.PI * 2;
        const r = 150 + Math.random() * 60;
        const cx = VIEW_W / 2;
        const cy = VIEW_H * 0.45;
        ctx.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.6);
        ctx.lineTo(cx + Math.cos(a) * (r + 60), cy + Math.sin(a) * (r + 60) * 0.6);
      }
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    // Bloom: blurry upscaled emitter layer added on top.
    ctx.globalCompositeOperation = 'lighter';
    ctx.imageSmoothingEnabled = true;
    ctx.globalAlpha = 0.9;
    ctx.drawImage(this.glow, 0, 0, VIEW_W, VIEW_H);
    ctx.globalAlpha = 1;
    ctx.imageSmoothingEnabled = false;
    ctx.globalCompositeOperation = 'source-over';
    ctx.drawImage(this.vignette, 0, 0);
    ctx.restore();
    if (f.fade && f.fade > 0) {
      ctx.globalAlpha = Math.min(1, f.fade);
      ctx.fillStyle = '#05030c';
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
      ctx.globalAlpha = 1;
    }
  }

  private drawPlayer(world: World, f: FrameInfo, playerPercent: number, camX: number, dt: number): void {
    const v = world.vehicle;
    const pct = v.speed / MAX_SPEED;
    const motion = !f.reducedMotion;
    const seg = findSegment(world.track, v.z + PLAYER_Z);
    const scale = CAMERA_DEPTH / PLAYER_Z;
    const camY = interpolate(seg.p1.camera.y, seg.p2.camera.y, playerPercent);
    const baseY = VIEW_H / 2 - (scale * camY * VIEW_H) / 2;
    const baseX = VIEW_W / 2 + (v.x - camX) * ROAD_WIDTH * scale * (VIEW_W / 2);

    let bounce = 0;
    if (motion) {
      if (f.phase === 'title') bounce = Math.sin(this.t * 22) > 0.6 ? 1 : 0;
      else bounce = Math.round(Math.sin(this.t * 31) * pct * (world.offRoad ? 2 : 0.7));
    }
    const lean = v.steer + seg.curve * pct * 0.12;
    const li = lean < -0.3 ? 0 : lean > 0.3 ? 2 : 1;
    this.wheel += (v.speed * dt) / 260;
    const art = this.bank.player[li][f.braking ? 1 : 0][Math.floor(this.wheel) % 3];
    const dx = Math.round(baseX - art.w / 2);
    const dy = Math.round(baseY - art.h + bounce);
    this.ctx.drawImage(art.canvas, dx, dy);
    for (const e of art.emitters) this.addGlow(dx + e.x, dy + e.y, e.r * 2.4, e.color, f.braking ? 1 : 0.75);

    // Idle exhaust puffs and impact sparks.
    if (motion && pct < 0.25 && Math.random() < dt * 9) {
      for (const ox of [-38, 34]) {
        this.effects.push({ x: dx + art.w / 2 + ox, y: dy + 35, vx: (Math.random() - 0.5) * 8, vy: -8 - Math.random() * 6, life: 0, max: 0.9, color: '#8a84a8', size: 2 });
      }
    }
    if (motion && world.bump > 0.5 && Math.random() < 0.6) {
      for (let i = 0; i < 3; i++) {
        this.effects.push({ x: baseX + (Math.random() - 0.5) * 90, y: baseY - 10, vx: (Math.random() - 0.5) * 120, vy: -40 - Math.random() * 60, life: 0, max: 0.4, color: '#ffd27a', size: 1 });
      }
    }
  }
}
