import { describe, expect, it } from 'vitest';
import { FIXED_STEP } from './constants';
import { buildTrack } from './road';
import { createWorld, milestoneProgress, progress, setCruise, skipAhead, stepWorld, type World } from './sim';
import { getStage, STAGE_ORDER, STAGES } from './stages';
import { SOUNDTRACKS } from './soundtracks';
import { getChapter } from '../content/content';

const vancouver = getStage('vancouver');

/** Drives on cruise/autopilot, collecting events, until finished or out of time. */
function drive(world: World, maxSeconds: number) {
  const milestones: string[] = [];
  let finished = false;
  let t = 0;
  for (; t < maxSeconds && !finished; t += FIXED_STEP) {
    const ev = stepWorld(world, { throttle: 1, brake: 0, steer: 0 }, FIXED_STEP);
    if (ev.milestone) milestones.push(ev.milestone);
    if (ev.finished) finished = true;
  }
  return { milestones, finished, seconds: t };
}

describe('stage data', () => {
  it('every stage milestone has a story card in the content config', () => {
    for (const stage of Object.values(STAGES)) {
      const chapter = getChapter(stage.id);
      for (const m of stage.milestones) expect(chapter.milestones[m.id], `${stage.id}/${m.id}`).toBeDefined();
    }
  });

  it('builds a deterministic track with ordered start, milestone and finish', () => {
    const a = buildTrack(vancouver);
    const b = buildTrack(vancouver);
    expect(a.segments.length).toBe(b.segments.length);
    expect(a.segments.map((s) => s.sprites.length)).toEqual(b.segments.map((s) => s.sprites.length));
    const mz = a.milestoneZ.home;
    expect(mz).toBeGreaterThan(a.startIndex * 200);
    expect(a.finishZ).toBeGreaterThan(mz);
  });
});

describe('stage progression', () => {
  it('reaches the checkpoint exactly once, then the finish, in a 30-60s cruise', () => {
    const world = createWorld(vancouver);
    setCruise(world.vehicle, true);
    const { milestones, finished, seconds } = drive(world, 120);
    expect(milestones).toEqual(['home']);
    expect(finished).toBe(true);
    expect(seconds).toBeGreaterThan(25);
    expect(seconds).toBeLessThan(65);
    expect(progress(world)).toBe(1);
  });

  it('progress is monotonic and the milestone sits mid-stage on the HUD', () => {
    const world = createWorld(vancouver);
    setCruise(world.vehicle, true);
    let last = progress(world);
    for (let i = 0; i < 600; i++) {
      stepWorld(world, { throttle: 1, brake: 0, steer: 0 }, FIXED_STEP);
      const p = progress(world);
      expect(p).toBeGreaterThanOrEqual(last);
      last = p;
    }
    const [m] = milestoneProgress(world);
    expect(m.at).toBeGreaterThan(0.3);
    expect(m.at).toBeLessThan(0.7);
  });

  it('skipAhead jumps to just before the next checkpoint, then to the finish', () => {
    const world = createWorld(vancouver);
    skipAhead(world);
    const p1 = progress(world);
    expect(p1).toBeGreaterThan(0.3);
    expect(p1).toBeLessThan(milestoneProgress(world)[0].at);
    const first = drive(world, 10);
    expect(first.milestones).toEqual(['home']);
    skipAhead(world);
    expect(progress(world)).toBeGreaterThan(0.85);
    expect(drive(world, 15).finished).toBe(true);
  });
});

describe('chapter chain', () => {
  it('has a unique id and checkpoint per chapter, and a soundtrack for each', () => {
    const ids = STAGE_ORDER.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    const milestones = STAGE_ORDER.flatMap((s) => s.milestones.map((m) => m.id));
    expect(new Set(milestones).size).toBe(milestones.length);
    expect(SOUNDTRACKS.length).toBe(STAGE_ORDER.length);
  });

  it('every chapter reaches its checkpoints and finish, for a full run of about two minutes', () => {
    let total = 0;
    for (const stage of STAGE_ORDER) {
      const world = createWorld(stage);
      setCruise(world.vehicle, true);
      const { milestones, finished, seconds } = drive(world, 120);
      expect(finished, stage.id).toBe(true);
      expect(milestones, stage.id).toEqual(stage.milestones.map((m) => m.id));
      expect(seconds, stage.id).toBeGreaterThan(18);
      expect(seconds, stage.id).toBeLessThan(50);
      total += seconds;
    }
    expect(total).toBeGreaterThan(100);
    expect(total).toBeLessThan(190);
  });
});
