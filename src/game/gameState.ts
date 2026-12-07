/** Pure game-flow state machine (no rendering, no DOM). */
export type Phase = 'title' | 'playing' | 'paused' | 'story' | 'complete';

export type GameEvent =
  | { type: 'START' }
  | { type: 'PAUSE' }
  | { type: 'RESUME' }
  | { type: 'MILESTONE'; id: string }
  | { type: 'DISMISS_STORY' }
  | { type: 'FINISH' }
  | { type: 'REPLAY' }
  | { type: 'QUIT' };

export interface GameState {
  phase: Phase;
  /** Milestone whose story card is open (phase === 'story'). */
  storyId: string | null;
  reached: readonly string[];
  /** Incremented every time a run (re)starts; the engine resets the world on change. */
  run: number;
}

export const initialGameState: GameState = { phase: 'title', storyId: null, reached: [], run: 0 };

const freshRun = (s: GameState): GameState => ({ phase: 'playing', storyId: null, reached: [], run: s.run + 1 });

export function reduce(state: GameState, event: GameEvent): GameState {
  switch (event.type) {
    case 'START':
      return state.phase === 'title' ? freshRun(state) : state;
    case 'PAUSE':
      return state.phase === 'playing' ? { ...state, phase: 'paused' } : state;
    case 'RESUME':
      return state.phase === 'paused' ? { ...state, phase: 'playing' } : state;
    case 'MILESTONE':
      if (state.phase !== 'playing' || state.reached.includes(event.id)) return state;
      return { ...state, phase: 'story', storyId: event.id, reached: [...state.reached, event.id] };
    case 'DISMISS_STORY':
      return state.phase === 'story' ? { ...state, phase: 'playing', storyId: null } : state;
    case 'FINISH':
      return state.phase === 'playing' ? { ...state, phase: 'complete', storyId: null } : state;
    case 'REPLAY':
      return state.phase === 'paused' || state.phase === 'complete' ? freshRun(state) : state;
    case 'QUIT':
      return state.phase === 'title' ? state : { ...state, phase: 'title', storyId: null };
    default:
      return state;
  }
}

/** Whether the simulation should advance in this phase. */
export const simulates = (phase: Phase): boolean => phase === 'playing' || phase === 'complete';
