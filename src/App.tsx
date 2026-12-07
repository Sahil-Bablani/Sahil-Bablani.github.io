import { useCallback, useEffect, useState } from 'react';
import { canvasSupported } from './ui/hooks';
import { GameView } from './ui/GameView';
import { Portfolio } from './ui/Portfolio';

const PORTFOLIO_HASH = '#portfolio';

export function App() {
  const [portfolioOpen, setPortfolioOpen] = useState(() => window.location.hash === PORTFOLIO_HASH);
  const [fallback, setFallback] = useState<string | null>(() =>
    canvasSupported() ? null : 'Your browser could not start the game renderer, so here is the portfolio instead.',
  );

  useEffect(() => {
    const onHash = () => setPortfolioOpen(window.location.hash === PORTFOLIO_HASH);
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const openPortfolio = useCallback(() => {
    if (window.location.hash !== PORTFOLIO_HASH) window.location.hash = PORTFOLIO_HASH;
    setPortfolioOpen(true);
  }, []);

  const closePortfolio = useCallback(() => {
    setPortfolioOpen(false);
    history.replaceState(null, '', window.location.pathname + window.location.search);
  }, []);

  const onFatal = useCallback((err: unknown) => {
    console.error('[road-so-far] renderer failed', err);
    setFallback('The game renderer hit a problem on this device, so here is the portfolio instead.');
  }, []);

  if (fallback) {
    return <Portfolio notice={fallback} />;
  }

  return (
    <>
      <GameView suspended={portfolioOpen} onOpenPortfolio={openPortfolio} onFatal={onFatal} />
      {portfolioOpen && <Portfolio onClose={closePortfolio} />}
    </>
  );
}
