import { useEffect, useRef } from 'react';
import { content } from '../content/content';
import type { Game, Snapshot } from '../game/Game';

interface Props {
  game: Game;
  snap: Snapshot;
  onOpenPortfolio: () => void;
}

export function PauseMenu({ game, snap, onOpenPortfolio }: Props) {
  const firstRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    firstRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <div className="overlay dim">
      <section className="card card-menu" role="dialog" aria-modal="true" aria-labelledby="pause-title">
        <h2 id="pause-title" className="card-title">
          PAUSED
        </h2>
        <div className="menu-list">
          <button ref={firstRef} className="btn btn-primary" onClick={game.resume}>
            ▶ RESUME <span className="btn-hint">ESC</span>
          </button>
          <button className="btn" onClick={game.skipAhead}>
            ▶▶ SKIP TO NEXT CHECKPOINT
          </button>
          <button className="btn" onClick={game.replay}>
            ↻ RESTART CHAPTER
          </button>
          <div className="chapter-select" role="group" aria-label="Chapter select">
            <span className="chapter-select-label">CHAPTER SELECT</span>
            {content.chapters.map((c, i) => (
              <button
                key={c.id}
                className={`btn btn-chapter ${i === snap.chapter ? 'is-current' : ''}`}
                aria-current={i === snap.chapter ? 'true' : undefined}
                aria-label={`Chapter ${c.number}: ${c.location}`}
                title={`${c.location} · ${c.title}`}
                onClick={() => game.playChapter(i)}
              >
                <span className="btn-chapter-num">{c.number}</span>
                <span className="btn-chapter-name">{c.location.split(/[,/]/)[0].trim()}</span>
              </button>
            ))}
          </div>
          <button className="btn btn-secondary" onClick={onOpenPortfolio}>
            ▤ VIEW PORTFOLIO
          </button>
          <div className="menu-toggles">
            <button className="btn btn-toggle" aria-pressed={snap.sound} onClick={() => void game.toggleSound()}>
              SOUND: {snap.sound ? `ON · ♪ ${snap.track}` : 'OFF'}
            </button>
            <button className="btn btn-toggle" aria-pressed={snap.cruise} onClick={game.toggleCruise}>
              CRUISE / AUTO-DRIVE: {snap.cruise ? 'ON' : 'OFF'}
            </button>
            <button className="btn btn-toggle" aria-pressed={snap.reducedMotion} onClick={() => game.setReducedMotion(!snap.reducedMotion)}>
              REDUCED MOTION: {snap.reducedMotion ? 'ON' : 'OFF'}
            </button>
          </div>
          <button className="btn btn-ghost" onClick={game.quit}>
            ⏏ QUIT TO TITLE
          </button>
        </div>
      </section>
    </div>
  );
}
