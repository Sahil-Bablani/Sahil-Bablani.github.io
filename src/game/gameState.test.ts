import { describe, expect, it } from 'vitest';
import { initialGameState, reduce, simulates, type GameEvent, type GameState } from './gameState';

const run = (...events: GameEvent[]): GameState => events.reduce(reduce, initialGameState);

describe('game state machine', () => {
  it('starts on the title screen and begins a run on START', () => {
    expect(initialGameState.phase).toBe('title');
    const s = run({ type: 'START' });
    expect(s.phase).toBe('playing');
    expect(s.run).toBe(1);
  });

  it('pauses and resumes only from the right phases', () => {
    expect(run({ type: 'PAUSE' }).phase).toBe('title');
    const paused = run({ type: 'START' }, { type: 'PAUSE' });
    expect(paused.phase).toBe('paused');
    expect(simulates(paused.phase)).toBe(false);
    expect(reduce(paused, { type: 'RESUME' }).phase).toBe('playing');
  });

  it('opens a milestone story once and returns to driving when dismissed', () => {
    const story = run({ type: 'START' }, { type: 'MILESTONE', id: 'home' });
    expect(story).toMatchObject({ phase: 'story', storyId: 'home', reached: ['home'] });
    const back = reduce(story, { type: 'DISMISS_STORY' });
    expect(back).toMatchObject({ phase: 'playing', storyId: null });
    expect(reduce(back, { type: 'MILESTONE', id: 'home' })).toBe(back);
  });

  it('ignores milestones while paused', () => {
    const paused = run({ type: 'START' }, { type: 'PAUSE' });
    expect(reduce(paused, { type: 'MILESTONE', id: 'home' })).toBe(paused);
  });

  it('finishes, replays with a fresh run, and quits to the title', () => {
    const done = run({ type: 'START' }, { type: 'MILESTONE', id: 'home' }, { type: 'DISMISS_STORY' }, { type: 'FINISH' });
    expect(done.phase).toBe('complete');
    expect(simulates(done.phase)).toBe(true);
    const replay = reduce(done, { type: 'REPLAY' });
    expect(replay).toMatchObject({ phase: 'playing', run: 2, reached: [] });
    expect(reduce(replay, { type: 'QUIT' }).phase).toBe('title');
    expect(reduce(replay, { type: 'REPLAY' })).toBe(replay);
  });

  it('rolls through chapters within one run, keeping progress, and stops at the last', () => {
    const s1 = run({ type: 'START' }, { type: 'MILESTONE', id: 'home' }, { type: 'DISMISS_STORY' }, { type: 'NEXT_CHAPTER', count: 5 });
    expect(s1).toMatchObject({ phase: 'playing', chapter: 1, run: 1, reached: ['home'] });
    const last = [2, 3, 4, 5].reduce<GameState>((s) => reduce(s, { type: 'NEXT_CHAPTER', count: 5 }), s1);
    expect(last.chapter).toBe(4);
    expect(reduce(last, { type: 'FINISH' }).phase).toBe('complete');
  });

  it('only changes chapter while driving or paused', () => {
    expect(reduce(initialGameState, { type: 'NEXT_CHAPTER', count: 5 })).toBe(initialGameState);
    const story = run({ type: 'START' }, { type: 'MILESTONE', id: 'home' });
    expect(reduce(story, { type: 'NEXT_CHAPTER', count: 5 })).toBe(story);
    const paused = run({ type: 'START' }, { type: 'PAUSE' });
    expect(reduce(paused, { type: 'NEXT_CHAPTER', count: 5 }).chapter).toBe(1);
  });

  it('starts or replays from a selected chapter with a fresh run', () => {
    expect(run({ type: 'START', chapter: 3 })).toMatchObject({ phase: 'playing', chapter: 3, run: 1 });
    const done = run({ type: 'START', chapter: 4 }, { type: 'FINISH' });
    expect(reduce(done, { type: 'REPLAY', chapter: 0 })).toMatchObject({ phase: 'playing', chapter: 0, run: 2, reached: [] });
    const paused = run({ type: 'START' }, { type: 'NEXT_CHAPTER', count: 5 }, { type: 'PAUSE' });
    expect(reduce(paused, { type: 'REPLAY', chapter: 2 })).toMatchObject({ phase: 'playing', chapter: 2, run: 2 });
  });
});
