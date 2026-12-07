import { LANE_CENTERS, MAX_SPEED, PLAYER_Z, SEGMENT_LENGTH } from './constants';
import { buildTrack, findSegment, type Segment, type Track, type TrafficCar } from './road';
import { createRng, pick, randRange } from './rng';
import { PLAYER_WIDTH, spriteWorldWidth } from './spriteMeta';
import type { StageDef } from './stages/types';
import { PHYSICS, clamp, createVehicle, setCruise, stepVehicle, type DriveInput, type VehicleState } from './vehicle';

export interface World {
  stage: StageDef;
  track: Track;
  vehicle: VehicleState;
  cars: TrafficCar[];
  /** Accumulated heading, used for parallax backdrop scrolling. */
  yaw: number;
  time: number;
  /** 0..1 impact intensity, decays over time (screen shake / sparks). */
  bump: number;
  offRoad: boolean;
  reached: Set<string>;
  finished: boolean;
  /** Smoothed camera x for the chase view. */
  camX: number;
  autoLane: number;
  /** Bumped every time a step produces a collision. */
  hits: number;
  recycled: number;
}

export interface StepEvents {
  milestone: string | null;
  finished: boolean;
  bumped: boolean;
}

export const carZ = (w: World): number => w.vehicle.z + PLAYER_Z;

export const startCarZ = (track: Track): number => (track.startIndex - 2) * SEGMENT_LENGTH;

export function createWorld(stage: StageDef, track: Track = buildTrack(stage)): World {
  const vehicle = createVehicle(startCarZ(track) - PLAYER_Z);
  for (const s of track.segments) s.cars = [];
  const world: World = {
    stage,
    track,
    vehicle,
    cars: [],
    yaw: 0,
    time: 0,
    bump: 0,
    offRoad: false,
    reached: new Set(),
    finished: false,
    camX: 0,
    autoLane: 1,
    hits: 0,
    recycled: 0,
  };
  const rng = createRng(stage.seed * 7 + 3);
  const startZ = (track.startIndex + 30) * SEGMENT_LENGTH;
  const span = track.finishZ - startZ;
  for (let i = 0; i < stage.traffic.count; i++) {
    const sprite = pick(rng, stage.traffic.models);
    const car: TrafficCar = {
      z: startZ + (span * (i + rng() * 0.6)) / stage.traffic.count,
      offset: pick(rng, LANE_CENTERS) + randRange(rng, -0.08, 0.08),
      speed: randRange(rng, stage.traffic.speed[0], stage.traffic.speed[1]) * MAX_SPEED,
      sprite,
      w: spriteWorldWidth(sprite),
      segIndex: -1,
    };
    placeCar(track, car);
    world.cars.push(car);
  }
  return world;
}

function placeCar(track: Track, car: TrafficCar) {
  const seg = findSegment(track, car.z);
  if (seg.index === car.segIndex) return;
  if (car.segIndex >= 0) {
    const old = track.segments[car.segIndex].cars;
    const i = old.indexOf(car);
    if (i >= 0) old.splice(i, 1);
  }
  seg.cars.push(car);
  car.segIndex = seg.index;
}

const overlap = (x1: number, w1: number, x2: number, w2: number, percent = 1): boolean => {
  const half = percent / 2;
  return !(x1 + w1 * half < x2 - w2 * half || x1 - w1 * half > x2 + w2 * half);
};

/** Lane-keeping autopilot used by cruise control / auto-drive (and on touch devices). */
export function autoSteer(world: World, seg: Segment): number {
  const v = world.vehicle;
  const pct = v.speed / MAX_SPEED;
  const { segments } = world.track;

  // Pick a lane: keep the current one unless slower traffic is ahead.
  const laneBlocked = (lane: number) => {
    for (let n = 1; n < 45; n++) {
      const s = segments[seg.index + n];
      if (!s) break;
      for (const c of s.cars) {
        if (c.speed < v.speed && Math.abs(c.offset - LANE_CENTERS[lane]) < 0.4) return n;
      }
    }
    return Infinity;
  };
  const current = laneBlocked(world.autoLane);
  if (current < 45) {
    let best = world.autoLane;
    let bestDist = current;
    for (const lane of [world.autoLane - 1, world.autoLane + 1]) {
      if (lane < 0 || lane >= LANE_CENTERS.length) continue;
      const d = laneBlocked(lane);
      if (d > bestDist) {
        best = lane;
        bestDist = d;
      }
    }
    world.autoLane = best;
  }

  const target = LANE_CENTERS[world.autoLane];
  const feedForward = pct * seg.curve * PHYSICS.centrifugal;
  return clamp(feedForward + (target - v.x) * 2.6, -1, 1);
}

const nearestLane = (x: number) => {
  let best = 0;
  for (let i = 1; i < LANE_CENTERS.length; i++) if (Math.abs(LANE_CENTERS[i] - x) < Math.abs(LANE_CENTERS[best] - x)) best = i;
  return best;
};

export interface StepOptions {
  /** Forces the autopilot (e.g. coasting after the finish line). */
  autopilot?: boolean;
}

/** Advances the world by one fixed step. Mutates `world`; returns events for the game layer. */
export function stepWorld(world: World, input: DriveInput, dt: number, opts: StepOptions = {}): StepEvents {
  const events: StepEvents = { milestone: null, finished: false, bumped: false };
  const { track } = world;
  const v = world.vehicle;
  const prevCarZ = carZ(world);
  const seg = findSegment(track, prevCarZ);

  let drive = input;
  const manualSteer = Math.abs(input.steer) > 0.05;
  if ((v.cruise || opts.autopilot) && !manualSteer) drive = { ...input, steer: autoSteer(world, seg) };
  else if (manualSteer) world.autoLane = nearestLane(v.x);

  world.offRoad = Math.abs(v.x) > 1;
  stepVehicle(v, drive, seg.curve, world.offRoad, dt);

  // Keep the car on the track.
  const maxZ = track.length - (PLAYER_Z + SEGMENT_LENGTH * 2);
  if (v.z > maxZ) {
    v.z = maxZ;
    v.speed = 0;
  }

  const pct = v.speed / MAX_SPEED;
  world.yaw += (0.0012 * seg.curve * v.speed * dt) / SEGMENT_LENGTH;
  world.time += dt;

  // Waterfront seawall: a soft wall instead of driving into the water.
  if (seg.water) {
    const wallX = 1.15;
    const left = seg.water !== 'right' && v.x < -wallX;
    const right = seg.water !== 'left' && v.x > wallX;
    if (left || right) {
      v.x = left ? -wallX : wallX;
      v.speed *= 1 - 1.2 * dt;
      if (world.bump < 0.2 && pct > 0.2) events.bumped = true;
      world.bump = Math.max(world.bump, 0.25);
    }
  }

  const nowCarZ = carZ(world);
  const playerSeg = findSegment(track, nowCarZ);

  // Roadside objects: forgiving bump that slows you and nudges you back toward the road.
  if (world.offRoad) {
    for (const s of playerSeg.sprites) {
      if (!s.collide) continue;
      const sx = s.offset + (s.w / 2) * (s.offset > 0 ? 1 : -1);
      if (overlap(v.x, PLAYER_WIDTH, sx, s.w, 0.8)) {
        v.speed = Math.min(v.speed * 0.45, MAX_SPEED * 0.3);
        v.x += v.x > 0 ? -0.18 : 0.18;
        world.bump = 1;
        world.hits++;
        events.bumped = true;
        break;
      }
    }
  }

  // Traffic.
  for (const car of world.cars) {
    car.z += car.speed * dt;
    const rel = car.z - nowCarZ;
    // Recycle cars that fall far behind to keep traffic light but constant.
    if (rel < -SEGMENT_LENGTH * 30) {
      const ahead = nowCarZ + SEGMENT_LENGTH * (110 + ((world.recycled++ * 37) % 70));
      if (ahead < track.finishZ - SEGMENT_LENGTH * 5) car.z = ahead;
    } else if (car.z > track.finishZ + SEGMENT_LENGTH * 60) {
      car.z = 0;
    }
    placeCar(track, car);

    if (v.speed > car.speed && Math.abs(car.z - nowCarZ) < SEGMENT_LENGTH * 0.9 && overlap(v.x, PLAYER_WIDTH, car.offset, car.w, 0.85)) {
      v.speed = car.speed * 0.8;
      v.z = car.z - PLAYER_Z - SEGMENT_LENGTH * 0.9;
      v.x += v.x > car.offset ? 0.12 : -0.12;
      world.bump = 0.8;
      world.hits++;
      events.bumped = true;
    }
  }

  world.bump *= Math.exp(-3 * dt);
  world.camX += (v.x - world.camX) * (1 - Math.exp(-6 * dt));

  // Milestones / finish (detected by crossing, so nothing is skipped at high speed).
  const crossedZ = carZ(world);
  for (const m of world.stage.milestones) {
    const z = track.milestoneZ[m.id];
    if (!world.reached.has(m.id) && prevCarZ < z && crossedZ >= z) {
      world.reached.add(m.id);
      events.milestone = m.id;
      break;
    }
  }
  if (!world.finished && prevCarZ < track.finishZ && crossedZ >= track.finishZ) {
    world.finished = true;
    events.finished = true;
  }
  return events;
}

/** 0..1 progress from the start line to the finish line. */
export function progress(world: World): number {
  const start = startCarZ(world.track);
  return clamp((carZ(world) - start) / (world.track.finishZ - start), 0, 1);
}

/** Milestone positions as 0..1 progress values (for the HUD bar). */
export function milestoneProgress(world: World): Array<{ id: string; at: number }> {
  const start = startCarZ(world.track);
  const span = world.track.finishZ - start;
  return world.stage.milestones.map((m) => ({ id: m.id, at: clamp((world.track.milestoneZ[m.id] - start) / span, 0, 1) }));
}

/** Teleports just before the next unreached milestone (or the finish), keeping cruising speed. */
export function skipAhead(world: World): void {
  const z = carZ(world);
  const targets = world.stage.milestones
    .filter((m) => !world.reached.has(m.id))
    .map((m) => world.track.milestoneZ[m.id])
    .filter((mz) => mz > z);
  const target = targets.length ? Math.min(...targets) : world.track.finishZ;
  const lead = SEGMENT_LENGTH * 25;
  if (target - lead > z) world.vehicle.z = target - lead - PLAYER_Z;
  world.vehicle.x = clamp(world.vehicle.x, -0.7, 0.7);
  world.camX = world.vehicle.x;
  world.vehicle.speed = Math.max(world.vehicle.speed, MAX_SPEED * 0.6);
  // Clear traffic directly in front so the skip doesn't land in a crash.
  for (const car of world.cars) {
    const rel = car.z - carZ(world);
    if (rel > -SEGMENT_LENGTH * 2 && rel < SEGMENT_LENGTH * 12) {
      car.z += SEGMENT_LENGTH * 40;
      placeCar(world.track, car);
    }
  }
}

export { setCruise };
