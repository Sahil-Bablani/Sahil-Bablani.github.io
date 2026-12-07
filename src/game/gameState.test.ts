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
    const story = run({ type: 'START' }, { type: 'MILESTONE', id: 'origins' });
    expect(story).toMatchObject({ phase: 'story', storyId: 'origins', reached: ['origins'] });
    const back = reduce(story, { type: 'DISMISS_STORY' });
    expect(back).toMatchObject({ phase: 'playing', storyId: null });
    expect(reduce(back, { type: 'MILESTONE', id: 'origins' })).toBe(back);
  });

  it('ignores milestones while paused', () => {
    const paused = run({ type: 'START' }, { type: 'PAUSE' });
    expect(reduce(paused, { type: 'MILESTONE', id: 'origins' })).toBe(paused);
  });

  it('finishes, replays with a fresh run, and quits to the title', () => {
    const done = run({ type: 'START' }, { type: 'MILESTONE', id: 'origins' }, { type: 'DISMISS_STORY' }, { type: 'FINISH' });
    expect(done.phase).toBe('complete');
    expect(simulates(done.phase)).toBe(true);
    const replay = reduce(done, { type: 'REPLAY' });
    expect(replay).toMatchObject({ phase: 'playing', run: 2, reached: [] });
    expect(reduce(replay, { type: 'QUIT' }).phase).toBe('title');
    expect(reduce(replay, { type: 'REPLAY' })).toBe(replay);
  });
});
