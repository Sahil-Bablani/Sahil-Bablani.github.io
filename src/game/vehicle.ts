import { MAX_SPEED } from './constants';

export interface PhysicsParams {
  maxSpeed: number;
  accel: number;
  brake: number;
  drag: number;
  offRoadDecel: number;
  offRoadLimit: number;
  centrifugal: number;
  /** Exponential steering response rate (1/s): models steering inertia. */
  steerRate: number;
  /** Lateral movement (road half-widths per second) at full speed and full lock. */
  steerPower: number;
  /** Minimum speed cruise control will hold. */
  cruiseMin: number;
  maxX: number;
}

export const PHYSICS: PhysicsParams = {
  maxSpeed: MAX_SPEED,
  accel: MAX_SPEED / 4,
  brake: MAX_SPEED / 1.3,
  drag: MAX_SPEED / 7,
  offRoadDecel: MAX_SPEED / 1.5,
  offRoadLimit: MAX_SPEED / 2.6,
  centrifugal: 0.2,
  steerRate: 8,
  steerPower: 2.1,
  cruiseMin: MAX_SPEED * 0.72,
  maxX: 2.4,
};

export interface VehicleState {
  /** Camera z along the track (the car sits PLAYER_Z ahead). */
  z: number;
  /** Lateral position, road-normalized (road edges at ±1). */
  x: number;
  speed: number;
  /** Smoothed steering value (-1..1). */
  steer: number;
  cruise: boolean;
  cruiseSpeed: number;
}

export interface DriveInput {
  throttle: number; // 0..1
  brake: number; // 0..1
  steer: number; // -1..1
}

export const NO_INPUT: DriveInput = { throttle: 0, brake: 0, steer: 0 };

export const createVehicle = (z = 0): VehicleState => ({
  z,
  x: 0,
  speed: 0,
  steer: 0,
  cruise: false,
  cruiseSpeed: 0,
});

export const clamp = (v: number, min: number, max: number): number => Math.max(min, Math.min(max, v));

export function setCruise(v: VehicleState, on: boolean, p: PhysicsParams = PHYSICS): void {
  v.cruise = on;
  if (on) v.cruiseSpeed = Math.max(v.speed, p.cruiseMin);
}

/**
 * Integrates one physics step (mutates `v`). Call with a small, fixed dt
 * (see `runFixedSteps`) for frame-rate independent results.
 */
export function stepVehicle(
  v: VehicleState,
  input: DriveInput,
  curve: number,
  offRoad: boolean,
  dt: number,
  p: PhysicsParams = PHYSICS,
): VehicleState {
  const pct = v.speed / p.maxSpeed;

  // Steering inertia: the wheel eases toward the requested lock.
  v.steer += (clamp(input.steer, -1, 1) - v.steer) * (1 - Math.exp(-p.steerRate * dt));

  // Lateral motion scales with speed; curves push the car outward (centrifugal pull).
  const lateral = dt * p.steerPower * pct;
  v.x += v.steer * lateral;
  v.x -= lateral * pct * curve * p.centrifugal;
  v.x = clamp(v.x, -p.maxX, p.maxX);

  // Longitudinal.
  const throttle = clamp(input.throttle, 0, 1);
  const brake = clamp(input.brake, 0, 1);
  if (brake > 0.05) v.cruise = false;

  let accel = 0;
  if (throttle > 0) {
    accel += throttle * p.accel * (1 - 0.6 * pct);
    if (v.cruise) v.cruiseSpeed = Math.max(v.cruiseSpeed, v.speed);
  } else if (v.cruise) {
    const error = v.cruiseSpeed - v.speed;
    accel += clamp(error * 2, -p.drag * 2, p.accel * (1 - 0.6 * pct));
  } else {
    accel -= p.drag;
  }
  accel -= brake * p.brake;

  v.speed += accel * dt;
  if (offRoad && v.speed > p.offRoadLimit) {
    v.speed = Math.max(p.offRoadLimit, v.speed - p.offRoadDecel * dt);
  }
  v.speed = clamp(v.speed, 0, p.maxSpeed);
  v.z += v.speed * dt;
  return v;
}

/**
 * Fixed-timestep accumulator. Runs `step(stepDt)` as many times as fit into the
 * accumulated time and returns the leftover, so variable frame rates produce the
 * same simulation.
 */
export function runFixedSteps(accumulator: number, frameDt: number, stepDt: number, step: (dt: number) => void, maxSteps = 240): number {
  let acc = accumulator + frameDt;
  let n = 0;
  while (acc >= stepDt && n < maxSteps) {
    step(stepDt);
    acc -= stepDt;
    n++;
  }
  return n >= maxSteps ? 0 : acc;
}
