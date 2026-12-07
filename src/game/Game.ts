import { getChapter } from '../content/content';
import { FAST_FORWARD_SCALE, FIXED_STEP, MAX_FRAME_DT, MAX_SPEED, TOP_SPEED_KMH } from './constants';
import { AudioEngine } from './audio';
import { initialGameState, reduce, simulates, type GameEvent, type GameState, type Phase } from './gameState';
import { Input, type InputAction } from './input';
import { buildTrack, type Track } from './road';
import { Renderer } from './render/renderer';
import { createWorld, milestoneProgress, progress, setCruise, skipAhead, stepWorld, type World } from './sim';
import { FIRST_STAGE, getStage } from './stages';
import type { StageDef } from './stages/types';
import { runFixedSteps, type DriveInput } from './vehicle';

export interface Snapshot {
  phase: Phase;
  storyId: string | null;
  run: number;
  sound: boolean;
  fastForward: boolean;
  cruise: boolean;
  reducedMotion: boolean;
}

export interface HudData {
  speedKmh: number;
  speedPct: number;
  progress: number;
  offRoad: boolean;
  cruise: boolean;
  fastForward: boolean;
}

export interface GameOptions {
  reducedMotion: boolean;
  /** Touch devices start with auto-drive on. */
  touch: boolean;
  onFatal: (error: unknown) => void;
}

/** Owns the loop and wires input, simulation, game state, renderer and audio together. */
export class Game {
  readonly input = new Input();
  readonly audio = new AudioEngine();
  readonly stage: StageDef;
  readonly milestones: Array<{ id: string; at: number }>;
  private track: Track;
  private world: World;
  private renderer: Renderer;
  private state: GameState = initialGameState;
  private snap: Snapshot;
  private listeners = new Set<() => void>();
  private hudListeners = new Set<(h: HudData) => void>();
  private raf = 0;
  private last = 0;
  private acc = 0;
  private fastForward = false;
  private reducedMotion: boolean;
  private suspended = false;
  private disposed = false;
  private lastHud = 0;
  private offAction: () => void;

  constructor(canvas: HTMLCanvasElement, private opts: GameOptions) {
    this.stage = getStage(FIRST_STAGE);
    this.track = buildTrack(this.stage);
    this.world = createWorld(this.stage, this.track);
    this.renderer = new Renderer(canvas, this.stage);
    this.reducedMotion = opts.reducedMotion;
    this.milestones = milestoneProgress(this.world);
    this.snap = this.makeSnapshot();
    this.input.attach();
    this.offAction = this.input.onAction((a, e) => this.onAction(a, e));
    document.addEventListener('visibilitychange', this.onVisibility);
    this.raf = requestAnimationFrame(this.frame);
  }

  // --- external store for React -------------------------------------------------------
  subscribe = (l: () => void): (() => void) => {
    this.listeners.add(l);
    return () => this.listeners.delete(l);
  };
  getSnapshot = (): Snapshot => this.snap;
  onHud(l: (h: HudData) => void): () => void {
    this.hudListeners.add(l);
    return () => this.hudListeners.delete(l);
  }

  private makeSnapshot(): Snapshot {
    return {
      phase: this.state.phase,
      storyId: this.state.storyId,
      run: this.state.run,
      sound: this.audio.enabled,
      fastForward: this.fastForward,
      cruise: this.world.vehicle.cruise,
      reducedMotion: this.reducedMotion,
    };
  }

  private emit(): void {
    const next = this.makeSnapshot();
    const prev = this.snap;
    const changed = (Object.keys(next) as Array<keyof Snapshot>).some((k) => next[k] !== prev[k]);
    if (!changed) return;
    this.snap = next;
    this.input.capture = next.phase === 'playing';
    this.listeners.forEach((l) => l());
  }

  // --- commands -----------------------------------------------------------------------
  dispatch(event: GameEvent): void {
    const prev = this.state;
    this.state = reduce(this.state, event);
    if (this.state.run !== prev.run) this.resetRun();
    if (this.state.phase === 'story' && prev.phase !== 'story') this.audio.chime();
    this.emit();
  }

  private resetRun(): void {
    this.world = createWorld(this.stage, this.track);
    this.acc = 0;
    this.fastForward = false;
    this.input.reset();
    if (this.opts.touch) setCruise(this.world.vehicle, true);
  }

  start = (): void => this.dispatch({ type: 'START' });
  pause = (): void => this.dispatch({ type: 'PAUSE' });
  resume = (): void => this.dispatch({ type: 'RESUME' });
  dismissStory = (): void => this.dispatch({ type: 'DISMISS_STORY' });
  replay = (): void => this.dispatch({ type: 'REPLAY' });
  quit = (): void => this.dispatch({ type: 'QUIT' });

  toggleCruise = (): void => {
    if (!simulates(this.state.phase)) return;
    setCruise(this.world.vehicle, !this.world.vehicle.cruise);
    this.emit();
  };

  toggleFastForward = (): void => {
    if (this.state.phase !== 'playing') return;
    this.fastForward = !this.fastForward;
    if (this.fastForward) setCruise(this.world.vehicle, true);
    this.emit();
  };

  /** Jumps ahead to the next checkpoint (or the finish), then resumes driving. */
  skipAhead = (): void => {
    skipAhead(this.world);
    setCruise(this.world.vehicle, true);
    if (this.state.phase === 'paused') this.dispatch({ type: 'RESUME' });
    this.emit();
  };

  toggleSound = async (): Promise<void> => {
    try {
      await this.audio.setEnabled(!this.audio.enabled);
    } catch {
      // Audio is optional; ignore failures (e.g. autoplay policies).
    }
    this.emit();
  };

  setReducedMotion = (on: boolean): void => {
    this.reducedMotion = on;
    this.emit();
  };

  /** Called while the HTML portfolio covers the game. */
  setSuspended(on: boolean): void {
    this.suspended = on;
    this.input.enabled = !on;
    this.input.reset();
    if (on && this.state.phase === 'playing') this.dispatch({ type: 'PAUSE' });
  }

  get chapter() {
    return getChapter(this.stage.id);
  }

  private onAction(action: InputAction, e: KeyboardEvent | null): void {
    const phase = this.state.phase;
    const target = e?.target;
    const onControl = target instanceof HTMLElement && target.closest('button, a, [role="dialog"] *') !== null;
    switch (action) {
      case 'pause':
        if (phase === 'playing') this.pause();
        else if (phase === 'paused') this.resume();
        else if (phase === 'story') this.dismissStory();
        break;
      case 'confirm':
        // Let focused buttons/links handle Enter natively.
        if (onControl) return;
        if (phase === 'title') this.start();
        else if (phase === 'story') this.dismissStory();
        break;
      case 'cruise':
        this.toggleCruise();
        break;
      case 'fastForward':
        this.toggleFastForward();
        break;
      case 'mute':
        void this.toggleSound();
        break;
    }
  }

  private onVisibility = (): void => {
    if (document.hidden && this.state.phase === 'playing') this.pause();
  };

  // --- loop ---------------------------------------------------------------------------
  private frame = (now: number): void => {
    if (this.disposed) return;
    this.raf = requestAnimationFrame(this.frame);
    const dt = this.last ? Math.min(MAX_FRAME_DT, (now - this.last) / 1000) : 1 / 60;
    this.last = now;
    try {
      this.tick(dt);
    } catch (err) {
      this.dispose();
      this.opts.onFatal(err);
    }
  };

  private tick(dt: number): void {
    const phase = this.state.phase;
    let input: DriveInput = { throttle: 0, brake: 0, steer: 0 };
    if (phase === 'playing' && !this.suspended) input = this.input.read();
    if (phase === 'complete') input = { throttle: 0, brake: 0.35, steer: 0 };

    if (simulates(phase)) {
      const scale = this.fastForward && phase === 'playing' ? FAST_FORWARD_SCALE : 1;
      this.acc = runFixedSteps(this.acc, dt * scale, FIXED_STEP, (step) => {
        if (!simulates(this.state.phase)) return;
        const ev = stepWorld(this.world, input, step, { autopilot: this.state.phase === 'complete' });
        if (ev.bumped) this.audio.bump();
        if (ev.milestone) this.dispatch({ type: 'MILESTONE', id: ev.milestone });
        if (ev.finished) {
          this.fastForward = false;
          this.dispatch({ type: 'FINISH' });
        }
      });
      if (this.world.vehicle.cruise !== this.snap.cruise) this.emit();
    } else {
      this.world.time += dt;
    }

    const braking = phase === 'title' || phase === 'complete' || input.brake > 0 || (phase !== 'playing' && this.world.vehicle.speed < 1);
    this.renderer.render(this.world, { phase, dt, reducedMotion: this.reducedMotion, braking });

    const v = this.world.vehicle;
    const speedPct = v.speed / MAX_SPEED;
    this.audio.update(speedPct, input.throttle || (v.cruise ? 0.5 : 0), phase === 'title' || v.speed < 1);

    this.lastHud += dt;
    if (this.lastHud > 1 / 30) {
      this.lastHud = 0;
      const hud: HudData = {
        speedKmh: Math.round(speedPct * TOP_SPEED_KMH),
        speedPct,
        progress: progress(this.world),
        offRoad: this.world.offRoad,
        cruise: v.cruise,
        fastForward: this.fastForward,
      };
      this.hudListeners.forEach((l) => l(hud));
    }
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    this.offAction();
    this.input.detach();
    document.removeEventListener('visibilitychange', this.onVisibility);
    this.audio.dispose();
  }
}
