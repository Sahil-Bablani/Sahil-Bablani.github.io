import { useEffect, useRef } from 'react';
import { content } from '../content/content';
import type { Game } from '../game/Game';
import { ContentLink, Text } from './ContentText';

interface Props {
  game: Game;
  /** Milestone id, or null for the chapter-complete card. */
  storyId: string | null;
  onOpenPortfolio: () => void;
}

export function StoryDialog({ game, storyId, onOpenPortfolio }: Props) {
  const chapter = game.chapter;
  const card = storyId ? chapter.milestones[storyId] : chapter.completion;
  const primaryRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    primaryRef.current?.focus({ preventScroll: true });
  }, [storyId]);
  if (!card) return null;
  const next = content.chapters.find((c) => c.number === chapter.number + 1);
  const complete = storyId === null;

  return (
    <div className="overlay dim">
      <section className={`card ${complete ? 'card-complete' : 'card-story'}`} role="dialog" aria-modal="true" aria-labelledby="card-title">
        <p className="card-kicker">{card.kicker}</p>
        <h2 id="card-title" className="card-title">
          {card.title}
        </h2>
        <div className="card-body">
          {card.body.map((p, i) => (
            <Text key={i} as="p" value={p} />
          ))}
        </div>
        {card.links && card.links.length > 0 && (
          <p className="card-links">
            {card.links.map((l) => (
              <ContentLink key={l.label} link={l} className="btn btn-small" />
            ))}
          </p>
        )}
        {complete && next && (
          <p className="card-next">
            NEXT: CHAPTER {next.number} · {next.location.toUpperCase()} <span className="badge">COMING SOON</span>
          </p>
        )}
        {complete && <p className="card-ending">{content.ending}</p>}
        <div className="card-actions">
          {complete ? (
            <>
              <button ref={primaryRef} className="btn btn-primary" onClick={game.replay}>
                ↻ REPLAY
              </button>
              <button className="btn btn-secondary" onClick={onOpenPortfolio}>
                VIEW PORTFOLIO
              </button>
              <button className="btn btn-ghost" onClick={game.quit}>
                TITLE SCREEN
              </button>
            </>
          ) : (
            <button ref={primaryRef} className="btn btn-primary" onClick={game.dismissStory}>
              KEEP DRIVING <span className="btn-hint">ENTER</span>
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
