import { DRAW_DISTANCE, RUMBLE_LENGTH, SEGMENT_LENGTH } from './constants';
import { createRng, randRange } from './rng';
import { SPRITE_META, spriteWorldWidth, type SpriteId } from './spriteMeta';
import type { StageDef } from './stages/types';

export interface Point {
  world: { x: number; y: number; z: number };
  camera: { x: number; y: number; z: number };
  screen: { x: number; y: number; w: number; scale: number };
}

export interface SpriteInstance {
  id: SpriteId;
  /** Road-normalized x of the sprite's inner edge (negative = left side). */
  offset: number;
  w: number;
  collide: boolean;
}

export interface TrafficCar {
  z: number;
  offset: number;
  speed: number;
  sprite: SpriteId;
  w: number;
  segIndex: number;
}

export type SegmentMarker = 'start' | 'finish' | 'milestone';

export interface Segment {
  index: number;
  p1: Point;
  p2: Point;
  curve: number;
  dark: boolean;
  sprites: SpriteInstance[];
  cars: TrafficCar[];
  water: 'left' | 'right' | 'both' | null;
  city: boolean;
  marker: SegmentMarker | null;
  /** Renderer scratch values. */
  clip: number;
  fog: number;
}

export interface Track {
  segments: Segment[];
  startIndex: number;
  finishIndex: number;
  /** z (car position) at which the stage is finished. */
  finishZ: number;
  milestoneZ: Record<string, number>;
  length: number;
}

const point = (z: number, y: number): Point => ({
  world: { x: 0, y, z },
  camera: { x: 0, y: 0, z: 0 },
  screen: { x: 0, y: 0, w: 0, scale: 0 },
});

const easeIn = (a: number, b: number, t: number) => a + (b - a) * t * t;
const easeOut = (a: number, b: number, t: number) => a + (b - a) * (1 - (1 - t) * (1 - t));
const easeInOut = (a: number, b: number, t: number) => a + (b - a) * (-Math.cos(t * Math.PI) / 2 + 0.5);

export const START_INDEX = 12;

/** Builds the segment list for a stage from its section/scenery data. */
export function buildTrack(stage: StageDef): Track {
  const segments: Segment[] = [];
  const lastY = () => (segments.length === 0 ? 0 : segments[segments.length - 1].p2.world.y);

  let city = false;
  const addSegment = (curve: number, y: number, water: Segment['water']) => {
    const n = segments.length;
    segments.push({
      index: n,
      p1: point(n * SEGMENT_LENGTH, lastY()),
      p2: point((n + 1) * SEGMENT_LENGTH, y),
      curve,
      dark: Math.floor(n / RUMBLE_LENGTH) % 2 === 1,
      sprites: [],
      cars: [],
      water,
      city,
      marker: null,
      clip: 0,
      fog: 0,
    });
  };

  const addRoad = (enter: number, hold: number, leave: number, curve: number, hill: number, water: Segment['water']) => {
    const startY = lastY();
    const endY = startY + hill * SEGMENT_LENGTH;
    const total = enter + hold + leave;
    for (let n = 0; n < enter; n++) addSegment(easeIn(0, curve, n / enter), easeInOut(startY, endY, n / total), water);
    for (let n = 0; n < hold; n++) addSegment(curve, easeInOut(startY, endY, (enter + n) / total), water);
    for (let n = 0; n < leave; n++) addSegment(easeOut(curve, 0, n / leave), easeInOut(startY, endY, (enter + hold + n) / total), water);
  };

  const addSection = (length: number, curve: number, hill: number, water: Segment['water']) => {
    const enter = Math.max(1, Math.round(length * 0.25));
    const leave = enter;
    const hold = Math.max(0, length - enter - leave);
    addRoad(enter, hold, leave, curve, hill, water);
  };

  // Lead-in so the camera never looks at empty space behind the start line.
  addSection(START_INDEX + 8, 0, 0, stage.sections[0]?.water ?? null);
  for (const s of stage.sections) {
    const water = s.water ?? null;
    city = s.ground === 'city';
    if (s.sCurve) {
      const half = Math.round(s.length / 2);
      addSection(half, s.curve ?? 0, (s.hill ?? 0) / 2, water);
      addSection(s.length - half, -(s.curve ?? 0), (s.hill ?? 0) / 2, water);
    } else {
      addSection(s.length, s.curve ?? 0, s.hill ?? 0, water);
    }
  }
  const finishIndex = segments.length;
  // Run-off after the finish so the camera has road to look at while coasting
  // (it keeps the last section's surroundings so the final view stays in place).
  addSection(DRAW_DISTANCE + 80, 0, -lastY() / SEGMENT_LENGTH, stage.sections[stage.sections.length - 1]?.water ?? null);
  city = false;

  const startIndex = START_INDEX;
  segments[startIndex].marker = 'start';
  segments[finishIndex].marker = 'finish';

  const span = finishIndex - startIndex;
  const indexAt = (t: number) => Math.min(finishIndex, Math.max(startIndex, Math.round(startIndex + t * span)));

  const milestoneZ: Record<string, number> = {};
  for (const m of stage.milestones) {
    const idx = indexAt(m.at);
    segments[idx].marker = 'milestone';
    milestoneZ[m.id] = idx * SEGMENT_LENGTH;
  }

  const addSprite = (index: number, id: SpriteId, offset: number) => {
    const seg = segments[index];
    if (!seg) return;
    seg.sprites.push({ id, offset, w: spriteWorldWidth(id), collide: SPRITE_META[id].collide });
  };

  // Gates are centered arches spanning the road.
  // Placed a little past the start line so it reads as a distant arch on the title screen.
  addSprite(startIndex + 90, 'gate_start', 0);
  addSprite(finishIndex, 'gate_finish', 0);
  for (const m of stage.milestones) addSprite(indexAt(m.at), 'gate_milestone', 0);

  const rng = createRng(stage.seed);
  for (const rule of stage.scenery) {
    const from = indexAt(rule.from ?? 0);
    const to = rule.to === undefined ? segments.length - 1 : indexAt(rule.to);
    for (let i = from; i <= to; i += rule.every) {
      const seg = segments[i];
      if (!seg || seg.marker) continue;
      if (rule.chance !== undefined && rng() > rule.chance) continue;
      const side = rule.side === 'both' ? (rng() < 0.5 ? 'left' : 'right') : rule.side;
      const isWater = seg.water === side || seg.water === 'both';
      const where = rule.where ?? 'any';
      if (where === 'water' && !isWater) continue;
      if (where === 'land' && (isWater || seg.city)) continue;
      if (where === 'city' && (isWater || !seg.city)) continue;
      const mag = randRange(rng, rule.offset[0], rule.offset[1]);
      addSprite(i, rule.sprite, side === 'left' ? -mag : mag);
    }
  }
  // Landmarks may sit past the finish (at > 1), e.g. a destination just beyond the final gate.
  const landmarkAt = (t: number) => Math.min(segments.length - 1, Math.max(startIndex, Math.round(startIndex + t * span)));
  for (const l of stage.landmarks) addSprite(landmarkAt(l.at), l.sprite, l.offset);

  return {
    segments,
    startIndex,
    finishIndex,
    finishZ: finishIndex * SEGMENT_LENGTH,
    milestoneZ,
    length: segments.length * SEGMENT_LENGTH,
  };
}

export const findSegment = (track: Track, z: number): Segment => {
  const i = Math.floor(z / SEGMENT_LENGTH);
  return track.segments[Math.max(0, Math.min(track.segments.length - 1, i))];
};

export const interpolate = (a: number, b: number, t: number): number => a + (b - a) * t;
export const percentRemaining = (n: number, total: number): number => (n % total) / total;
