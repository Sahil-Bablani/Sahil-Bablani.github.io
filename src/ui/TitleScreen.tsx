import { useEffect, useRef } from 'react';
import { content } from '../content/content';
import type { Game } from '../game/Game';

interface Props {
  game: Game;
  touch: boolean;
  onOpenPortfolio: () => void;
}

export function TitleScreen({ game, touch, onOpenPortfolio }: Props) {
  const driveRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    driveRef.current?.focus({ preventScroll: true });
  }, []);
  const chapter = game.chapter;

  return (
    <section className="overlay title-screen" aria-labelledby="title-heading">
      <div className="title-block">
        <p className="title-kicker">{content.ownerName} presents</p>
        <h1 id="title-heading" className="title-logo">
          <span>THE ROAD</span>
          <span>SO FAR</span>
        </h1>
        <p className="title-tagline">{content.tagline}</p>
      </div>

      <div className="title-footer">
        <p className="title-chapter">
          CHAPTER {chapter.number} · {chapter.location.toUpperCase()} · {chapter.title.toUpperCase()}
        </p>
        {touch ? (
          <p className="controls-hint">Auto-drive is on · hold the pedals and steer with the on-screen buttons</p>
        ) : (
          <ul className="controls-hint" aria-label="Controls">
            <li><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> / <kbd>←</kbd><kbd>↑</kbd><kbd>↓</kbd><kbd>→</kbd> drive</li>
            <li><kbd>C</kbd> cruise</li>
            <li><kbd>F</kbd> fast-forward</li>
            <li><kbd>M</kbd> sound</li>
            <li><kbd>Esc</kbd> menu</li>
          </ul>
        )}
      </div>
      <div className="title-actions">
        <button ref={driveRef} className="btn btn-primary btn-big blink-border" onClick={game.start}>
          <span className="btn-key" aria-hidden="true">{touch ? 'TAP' : '⏎'}</span>
          {touch ? 'TAP TO DRIVE' : 'PRESS ENTER TO DRIVE'}
        </button>
        <button className="btn btn-secondary btn-big" onClick={onOpenPortfolio}>
          <span className="btn-key" aria-hidden="true">▤</span>
          VIEW PORTFOLIO
        </button>
      </div>

    </section>
  );
}
