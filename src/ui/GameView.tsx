import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Game, type Snapshot } from '../game/Game';
import { isTouchDevice, prefersReducedMotion } from './hooks';
import { TitleScreen } from './TitleScreen';
import { Hud } from './Hud';
import { StoryDialog } from './StoryDialog';
import { PauseMenu } from './PauseMenu';
import { TouchControls } from './TouchControls';

interface Props {
  suspended: boolean;
  onOpenPortfolio: () => void;
  onFatal: (err: unknown) => void;
}

const EMPTY: Snapshot = {
  phase: 'title',
  storyId: null,
  run: 0,
  sound: false,
  track: '',
  fastForward: false,
  cruise: false,
  reducedMotion: false,
  chapter: 0,
  banner: null,
};
const noopSubscribe = () => () => {};

export function GameView({ suspended, onOpenPortfolio, onFatal }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mainRef = useRef<HTMLElement>(null);
  const [game, setGame] = useState<Game | null>(null);
  const [touch] = useState(isTouchDevice);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let g: Game;
    try {
      g = new Game(canvas, { reducedMotion: prefersReducedMotion(), touch, onFatal });
    } catch (err) {
      onFatal(err);
      return;
    }
    setGame(g);
    if (import.meta.env.DEV) (window as unknown as { __game?: Game }).__game = g;
    return () => {
      g.dispose();
      setGame(null);
    };
  }, [onFatal, touch]);

  useEffect(() => {
    game?.setSuspended(suspended);
    // Keep the game out of the tab order / accessibility tree while the portfolio covers it.
    mainRef.current?.toggleAttribute('inert', suspended);
  }, [game, suspended]);

  const snap = useSyncExternalStore(game?.subscribe ?? noopSubscribe, game?.getSnapshot ?? (() => EMPTY));
  const { phase } = snap;

  return (
    <main className={`game ${snap.reducedMotion ? 'reduced-motion' : ''}`} aria-label="THE ROAD SO FAR game" ref={mainRef}>
      <div className="screen">
        <canvas
          ref={canvasRef}
          className="screen-canvas"
          role="img"
          aria-label="Pixel-art driving scene: a black coupe on the road through the chapters of a life"
        />
        <div className="scanlines" aria-hidden="true" />
        {game && (
          <>
            {phase === 'title' && <TitleScreen game={game} touch={touch} onOpenPortfolio={onOpenPortfolio} />}
            {phase !== 'title' && <Hud game={game} snap={snap} />}
            {snap.banner && (phase === 'playing' || phase === 'paused') && (
              <div key={snap.banner.key} className="chapter-banner" role="status">
                <p className="chapter-banner-kicker">{snap.banner.kicker}</p>
                <p className="chapter-banner-title">{snap.banner.title}</p>
              </div>
            )}
            {phase === 'playing' && touch && <TouchControls game={game} />}
            {phase === 'story' && snap.storyId && <StoryDialog game={game} storyId={snap.storyId} onOpenPortfolio={onOpenPortfolio} />}
            {phase === 'complete' && <StoryDialog game={game} storyId={null} onOpenPortfolio={onOpenPortfolio} />}
            {phase === 'paused' && <PauseMenu game={game} snap={snap} onOpenPortfolio={onOpenPortfolio} />}
          </>
        )}
      </div>
      <p className="sr-only" aria-live="polite">
        {phase === 'paused' ? 'Paused' : phase === 'playing' ? 'Driving' : ''}
      </p>
    </main>
  );
}
