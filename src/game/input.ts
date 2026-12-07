import type { DriveInput } from './vehicle';

export type InputAction = 'pause' | 'cruise' | 'fastForward' | 'mute' | 'confirm';

const STEER_LEFT = new Set(['ArrowLeft', 'KeyA']);
const STEER_RIGHT = new Set(['ArrowRight', 'KeyD']);
const THROTTLE = new Set(['ArrowUp', 'KeyW']);
const BRAKE = new Set(['ArrowDown', 'KeyS', 'Space']);
const ACTIONS: Record<string, InputAction> = {
  Escape: 'pause',
  KeyP: 'pause',
  KeyC: 'cruise',
  KeyF: 'fastForward',
  KeyM: 'mute',
  Enter: 'confirm',
};

const isTypingTarget = (t: EventTarget | null): boolean =>
  t instanceof HTMLElement && (t.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName));

/** Keyboard + touch input. Driving keys are polled; actions are delivered as events. */
export class Input {
  private keys = new Set<string>();
  private listeners = new Set<(a: InputAction, e: KeyboardEvent | null) => void>();
  /** When false (e.g. portfolio open), keys are ignored so the page behaves normally. */
  enabled = true;
  /** Whether arrow/space keys should be captured (prevent page scroll) while driving. */
  capture = false;
  readonly touch = { steer: 0, throttle: false, brake: false };

  private onDown = (e: KeyboardEvent) => {
    if (!this.enabled || isTypingTarget(e.target)) return;
    const action = ACTIONS[e.code];
    if (action && !e.repeat) this.listeners.forEach((l) => l(action, e));
    if (STEER_LEFT.has(e.code) || STEER_RIGHT.has(e.code) || THROTTLE.has(e.code) || BRAKE.has(e.code)) {
      this.keys.add(e.code);
      if (this.capture) e.preventDefault();
    }
  };
  private onUp = (e: KeyboardEvent) => this.keys.delete(e.code);
  private onBlur = () => this.reset();

  attach(target: Window = window): void {
    target.addEventListener('keydown', this.onDown);
    target.addEventListener('keyup', this.onUp);
    target.addEventListener('blur', this.onBlur);
  }

  detach(target: Window = window): void {
    target.removeEventListener('keydown', this.onDown);
    target.removeEventListener('keyup', this.onUp);
    target.removeEventListener('blur', this.onBlur);
  }

  onAction(listener: (a: InputAction, e: KeyboardEvent | null) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  /** Lets on-screen buttons trigger the same actions as keys. */
  trigger(action: InputAction): void {
    this.listeners.forEach((l) => l(action, null));
  }

  reset(): void {
    this.keys.clear();
    this.touch.steer = 0;
    this.touch.throttle = false;
    this.touch.brake = false;
  }

  private any(set: Set<string>): boolean {
    for (const k of set) if (this.keys.has(k)) return true;
    return false;
  }

  read(): DriveInput {
    if (!this.enabled) return { throttle: 0, brake: 0, steer: 0 };
    const left = this.any(STEER_LEFT);
    const right = this.any(STEER_RIGHT);
    let steer = (right ? 1 : 0) - (left ? 1 : 0);
    if (steer === 0) steer = this.touch.steer;
    return {
      throttle: this.any(THROTTLE) || this.touch.throttle ? 1 : 0,
      brake: this.any(BRAKE) || this.touch.brake ? 1 : 0,
      steer,
    };
  }
}
