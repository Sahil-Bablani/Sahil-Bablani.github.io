import { useEffect, useRef } from 'react';
import type { Game, Snapshot } from '../game/Game';

export function Hud({ game, snap }: { game: Game; snap: Snapshot }) {
  const speedRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const carRef = useRef<HTMLDivElement>(null);
  const gaugeRef = useRef<HTMLDivElement>(null);
  const offRef = useRef<HTMLSpanElement>(null);
  const detourRef = useRef<HTMLDivElement>(null);
  const chapter = game.chapter;

  useEffect(
    () =>
      game.onHud((h) => {
        if (speedRef.current) speedRef.current.textContent = String(h.speedKmh).padStart(3, '0');
        const pct = `${(h.progress * 100).toFixed(2)}%`;
        if (barRef.current) barRef.current.style.width = pct;
        if (carRef.current) carRef.current.style.left = pct;
        if (gaugeRef.current) gaugeRef.current.style.setProperty('--speed', String(Math.min(1, h.speedPct)));
        if (offRef.current) offRef.current.hidden = !h.offRoad;
        const d = game.chapter.detour;
        const state = !d || h.progress < d.from || h.progress >= d.to ? '' : h.progress < d.recalc ? 'alert' : 'gps';
        if (detourRef.current && detourRef.current.dataset.state !== state) detourRef.current.dataset.state = state;
      }),
    [game],
  );

  return (
    <div className="hud" aria-hidden={snap.phase !== 'playing'}>
      <div className="hud-top">
        <div className="hud-chapter">
          <span className="hud-chapter-num">CHAPTER {chapter.number}</span>
          <span className="hud-chapter-loc">{chapter.location.toUpperCase()}</span>
          <span className="hud-chapter-title">{chapter.title}</span>
        </div>
        <button className="btn btn-icon" onClick={game.pause} aria-label="Pause and open menu" disabled={snap.phase !== 'playing'}>
          ❚❚
        </button>
      </div>

      <div className="hud-progress" role="presentation">
        <span className="hud-progress-label">START</span>
        <div className="hud-progress-track">
          <div ref={barRef} className="hud-progress-fill" />
          {game.milestones.map((m) => (
            <span key={m.id} className="hud-progress-milestone" style={{ left: `${m.at * 100}%` }} title="Checkpoint" />
          ))}
          <div ref={carRef} className="hud-progress-car" />
        </div>
        <span className="hud-progress-label">FINISH</span>
      </div>

      {chapter.detour && (
        <div ref={detourRef} className="hud-detour" data-state="" role="status" aria-live="polite">
          <p className="hud-detour-alert">⛔ {chapter.detour.alert}</p>
          <p className="hud-detour-gps">
            <span className="hud-detour-label">GPS</span>
            <span className="hud-detour-spin" aria-hidden="true">⟳</span> {chapter.detour.gps}…
          </p>
        </div>
      )}

      <div className="hud-bottom">
        <div className="hud-flags">
          {snap.cruise && <span className="hud-flag on">CRUISE</span>}
          {snap.fastForward && <span className="hud-flag ff">▶▶ x2.5</span>}
          <span ref={offRef} className="hud-flag warn" hidden>
            OFF ROAD
          </span>
        </div>
        <div ref={gaugeRef} className="hud-speed">
          <div className="hud-speed-bar" />
          <span ref={speedRef} className="hud-speed-value">000</span>
          <span className="hud-speed-unit">KM/H</span>
        </div>
      </div>
    </div>
  );
}
