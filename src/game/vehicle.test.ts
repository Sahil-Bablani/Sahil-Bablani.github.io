import { describe, expect, it } from 'vitest';
import { FIXED_STEP } from './constants';
import { createVehicle, PHYSICS, runFixedSteps, setCruise, stepVehicle, type DriveInput, type VehicleState } from './vehicle';

/** Drives for `seconds` at a given render frame rate, using the fixed-step accumulator. */
function simulate(fps: number, seconds: number, input: (t: number) => DriveInput, curve = 0): VehicleState {
  const v = createVehicle();
  let acc = 0;
  let t = 0;
  const frames = Math.round(seconds * fps);
  for (let i = 0; i < frames; i++) {
    acc = runFixedSteps(acc, 1 / fps, FIXED_STEP, (dt) => {
      stepVehicle(v, input(t), curve, Math.abs(v.x) > 1, dt);
      t += dt;
    });
  }
  return v;
}

const throttleThenSteer = (t: number): DriveInput => ({ throttle: 1, brake: 0, steer: t > 2 && t < 3 ? 1 : 0 });

describe('vehicle physics', () => {
  it('is frame-rate independent (30 / 60 / 144 fps give the same result)', () => {
    const ref = simulate(60, 5, throttleThenSteer, 2);
    for (const fps of [30, 144]) {
      const v = simulate(fps, 5, throttleThenSteer, 2);
      // Results may differ by at most the one fixed step still waiting in the accumulator.
      expect(Math.abs(v.z - ref.z)).toBeLessThanOrEqual(ref.speed * FIXED_STEP + 1);
      expect(Math.abs(v.speed - ref.speed)).toBeLessThan(PHYSICS.accel * FIXED_STEP);
      expect(Math.abs(v.x - ref.x)).toBeLessThan(0.01);
    }
  });

  it('carries leftover time in the accumulator instead of dropping it', () => {
    let steps = 0;
    let acc = 0;
    for (let i = 0; i < 10; i++) acc = runFixedSteps(acc, 1 / 50, FIXED_STEP, () => steps++);
    // 10 frames * 20ms = 200ms = 24 steps of 1/120s (within one step of rounding)
    expect(steps).toBeGreaterThanOrEqual(23);
    expect(steps).toBeLessThanOrEqual(24);
    expect(acc).toBeGreaterThanOrEqual(0);
    expect(acc).toBeLessThan(FIXED_STEP);
  });

  it('accelerates toward top speed, coasts down, and brakes harder than it coasts', () => {
    const fast = simulate(60, 20, () => ({ throttle: 1, brake: 0, steer: 0 }));
    expect(fast.speed).toBeGreaterThan(PHYSICS.maxSpeed * 0.9);
    expect(fast.speed).toBeLessThanOrEqual(PHYSICS.maxSpeed);

    const coast = { ...fast };
    const braked = { ...fast };
    for (let i = 0; i < 60; i++) {
      stepVehicle(coast, { throttle: 0, brake: 0, steer: 0 }, 0, false, 1 / 60);
      stepVehicle(braked, { throttle: 0, brake: 1, steer: 0 }, 0, false, 1 / 60);
    }
    expect(coast.speed).toBeLessThan(fast.speed);
    expect(braked.speed).toBeLessThan(coast.speed);
  });

  it('pulls the car to the outside of a curve, and full lock can overcome it', () => {
    const drift = simulate(60, 3, () => ({ throttle: 1, brake: 0, steer: 0 }), 4);
    expect(drift.x).toBeLessThan(0);
    const fight = simulate(60, 3, () => ({ throttle: 1, brake: 0, steer: 1 }), 4);
    expect(fight.x).toBeGreaterThan(0);
  });

  it('slows the car off-road', () => {
    const v = createVehicle();
    v.speed = PHYSICS.maxSpeed;
    for (let i = 0; i < 120; i++) stepVehicle(v, { throttle: 1, brake: 0, steer: 0 }, 0, true, 1 / 60);
    expect(v.speed).toBeLessThanOrEqual(PHYSICS.offRoadLimit + 1);
  });

  it('cruise control holds speed and is cancelled by braking', () => {
    const v = createVehicle();
    setCruise(v, true);
    for (let i = 0; i < 60 * 10; i++) stepVehicle(v, { throttle: 0, brake: 0, steer: 0 }, 0, false, 1 / 60);
    expect(v.speed).toBeGreaterThan(PHYSICS.cruiseMin * 0.95);
    stepVehicle(v, { throttle: 0, brake: 1, steer: 0 }, 0, false, 1 / 60);
    expect(v.cruise).toBe(false);
  });
});
