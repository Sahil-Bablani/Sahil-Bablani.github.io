import type { MouseEvent as ReactMouseEvent, PointerEvent as ReactPointerEvent } from 'react';
import type { Game } from '../game/Game';

type Key = 'left' | 'right' | 'gas' | 'brake';

/** On-screen pedals and steering for touch devices. Auto-drive (cruise) is on by default. */
export function TouchControls({ game }: { game: Game }) {
  const t = game.input.touch;
  const set = (key: Key, on: boolean) => {
    if (key === 'left') t.steer = on ? -1 : t.steer === -1 ? 0 : t.steer;
    else if (key === 'right') t.steer = on ? 1 : t.steer === 1 ? 0 : t.steer;
    else if (key === 'gas') t.throttle = on;
    else t.brake = on;
  };
  const bind = (key: Key) => ({
    onPointerDown: (e: ReactPointerEvent<HTMLButtonElement>) => {
      e.currentTarget.setPointerCapture(e.pointerId);
      set(key, true);
    },
    onPointerUp: () => set(key, false),
    onPointerCancel: () => set(key, false),
    onLostPointerCapture: () => set(key, false),
    onContextMenu: (e: ReactMouseEvent) => e.preventDefault(),
  });

  return (
    <div className="touch-controls">
      <div className="touch-group">
        <button className="touch-btn" aria-label="Steer left" {...bind('left')}>◀</button>
        <button className="touch-btn" aria-label="Steer right" {...bind('right')}>▶</button>
      </div>
      <div className="touch-group">
        <button className="touch-btn touch-small" aria-label="Toggle auto-drive" onClick={game.toggleCruise}>AUTO</button>
        <button className="touch-btn" aria-label="Brake" {...bind('brake')}>BRK</button>
        <button className="touch-btn touch-gas" aria-label="Accelerate" {...bind('gas')}>GAS</button>
      </div>
    </div>
  );
}
