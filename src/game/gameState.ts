/** Pure game-flow state machine (no rendering, no DOM). */
export type Phase = 'title' | 'playing' | 'paused' | 'story' | 'complete';

export type GameEvent =
  | { type: 'START'; chapter?: number }
  | { type: 'PAUSE' }
  | { type: 'RESUME' }
  | { type: 'MILESTONE'; id: string }
  | { type: 'DISMISS_STORY' }
  /** The last chapter's finish line: the whole road is complete. */
  | { type: 'FINISH' }
  /** Seamless hand-off to the next chapter mid-drive (no new run). */
  | { type: 'NEXT_CHAPTER'; count: number }
  /** Restart from a chapter (defaults to the current one). */
  | { type: 'REPLAY'; chapter?: number }
  | { type: 'QUIT' };

export interface GameState {
  phase: Phase;
  /** Milestone whose story card is open (phase === 'story'). */
  storyId: string | null;
  reached: readonly string[];
  /** Incremented every time a run (re)starts; the engine resets the world on change. */
  run: number;
  /** Index into the ordered chapter list. */
  chapter: number;
}

export const initialGameState: GameState = { phase: 'title', storyId: null, reached: [], run: 0, chapter: 0 };

const freshRun = (s: GameState, chapter = s.chapter): GameState => ({
  phase: 'playing',
  storyId: null,
  reached: [],
  run: s.run + 1,
  chapter: Math.max(0, chapter),
});

export function reduce(state: GameState, event: GameEvent): GameState {
  switch (event.type) {
    case 'START':
      return state.phase === 'title' ? freshRun(state, event.chapter) : state;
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
    case 'NEXT_CHAPTER':
      if (state.phase !== 'playing' && state.phase !== 'paused') return state;
      return state.chapter + 1 < event.count ? { ...state, chapter: state.chapter + 1 } : state;
    case 'REPLAY':
      return state.phase === 'paused' || state.phase === 'complete' ? freshRun(state, event.chapter) : state;
    case 'QUIT':
      return state.phase === 'title' ? state : { ...state, phase: 'title', storyId: null };
    default:
      return state;
  }
}

/** Whether the simulation should advance in this phase. */
export const simulates = (phase: Phase): boolean => phase === 'playing' || phase === 'complete';
