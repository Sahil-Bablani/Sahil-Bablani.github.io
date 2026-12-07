import { useEffect, useRef, type MouseEvent } from 'react';
import { content } from '../content/content';
import { ContentLink, hasLink, Text } from './ContentText';

/** Joins the present parts with a separator, skipping empty ones. */
const joinMeta = (parts: Array<string | undefined>) => parts.filter((x) => x && x.trim()).join(' · ');

interface Props {
  /** When provided, the portfolio is an overlay over the game with a "back to the road" button. */
  onClose?: () => void;
  /** Shown when the game could not start (fallback mode). */
  notice?: string;
}

const SECTIONS = [
  ['about', 'About'],
  ['experience', 'Experience'],
  ['projects', 'Projects'],
  ['education', 'Education'],
  ['route', 'The Route'],
  ['contact', 'Contact'],
] as const;

export function Portfolio({ onClose, notice }: Props) {
  const p = content.portfolio;
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
    if (!onClose) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    document.body.classList.add('no-scroll');
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.classList.remove('no-scroll');
    };
  }, [onClose]);

  return (
    <div className={`portfolio ${onClose ? 'portfolio-overlay' : 'portfolio-page'}`} role={onClose ? 'dialog' : undefined} aria-modal={onClose ? true : undefined} aria-labelledby="pf-title">
      <header className="pf-header">
        <div className="pf-header-inner">
          <a className="skip-link" href="#pf-main" onClick={(e) => scrollTo(e, 'main')}>
            Skip to content
          </a>
          <p className="pf-brand">THE ROAD SO FAR</p>
          <nav aria-label="Portfolio sections" className="pf-nav">
            {SECTIONS.map(([id, label]) => (
              <a key={id} href={`#pf-${id}`} onClick={(e) => scrollTo(e, id)}>
                {label}
              </a>
            ))}
          </nav>
          {onClose && (
            <button className="btn btn-primary btn-small" onClick={onClose}>
              ◀ BACK TO THE ROAD
            </button>
          )}
        </div>
      </header>

      <div className="pf-main" id="pf-main">
        {notice && (
          <p className="pf-notice" role="status">
            {notice}
          </p>
        )}

        <section className="pf-hero" id="pf-about" aria-labelledby="pf-title">
          <h1 id="pf-title" ref={headingRef} tabIndex={-1}>
            {content.ownerName}
          </h1>
          <Text as="p" value={p.about.headline} />
          <div className="pf-quicklinks">
            <ContentLink link={p.resume} className="btn btn-small" />
            <ContentLink link={p.github} className="btn btn-small" />
            <ContentLink link={p.linkedin} className="btn btn-small" />
            <ContentLink link={p.contact.email} className="btn btn-small" label="Email" />
          </div>
          <h2>About</h2>
          {p.about.paragraphs.map((t, i) => (
            <Text key={i} as="p" value={t} />
          ))}
        </section>

        <section id="pf-experience" aria-labelledby="pf-exp-h">
          <h2 id="pf-exp-h">Experience</h2>
          <ol className="pf-list">
            {p.experience.map((x) => (
              <li key={x.org} className="pf-item">
                <h3>
                  {x.org}
                  {x.focus && <span className="pf-tag">{x.focus}</span>}
                </h3>
                <p className="pf-meta">{joinMeta([x.role, x.location, x.dates])}</p>
                {x.summary && <Text as="p" value={x.summary} />}
                {x.highlights && x.highlights.length > 0 && (
                  <ul>
                    {x.highlights.map((h, i) => (
                      <li key={i}>
                        <Text value={h} />
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ol>
        </section>

        <section id="pf-projects" aria-labelledby="pf-proj-h">
          <h2 id="pf-proj-h">Projects</h2>
          <ul className="pf-grid">
            {p.projects.map((x, i) => (
              <li key={i} className="pf-item">
                <h3>
                  <Text value={x.name} />
                </h3>
                <Text as="p" value={x.description} />
                {x.tech.length > 0 && (
                  <p className="pf-tech">
                    {x.tech.map((t) => (
                      <span key={t} className="pf-tag">
                        {t}
                      </span>
                    ))}
                  </p>
                )}
                {x.links.some(hasLink) && (
                  <p className="pf-links">
                    {x.links.map((l) => (
                      <ContentLink key={l.label} link={l} className="btn btn-small" />
                    ))}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </section>

        <section id="pf-education" aria-labelledby="pf-edu-h">
          <h2 id="pf-edu-h">Education</h2>
          <ul className="pf-list">
            {p.education.map((x, i) => (
              <li key={i} className="pf-item">
                <h3>
                  <Text value={x.school} />
                </h3>
                {joinMeta([x.location, x.dates]) && <p className="pf-meta">{joinMeta([x.location, x.dates])}</p>}
                <Text as="p" value={x.detail} />
              </li>
            ))}
          </ul>
        </section>

        <section id="pf-route" aria-labelledby="pf-route-h">
          <h2 id="pf-route-h">The Route</h2>
          <p>The game is one continuous drive through these chapters, about two minutes end to end. Pick any chapter from the pause menu.</p>
          <ol className="pf-route">
            {content.chapters.map((c) => (
              <li key={c.id} className={c.playable ? 'is-playable' : ''}>
                <span className="pf-route-num">{String(c.number).padStart(2, '0')}</span>
                <span>
                  <strong>{c.location}</strong> · {c.title}
                  {!c.playable && <span className="badge">COMING SOON</span>}
                </span>
              </li>
            ))}
          </ol>
          <p className="pf-ending">{content.ending}</p>
        </section>

        <section id="pf-contact" aria-labelledby="pf-contact-h">
          <h2 id="pf-contact-h">Contact</h2>
          <Text as="p" value={p.contact.blurb} />
          <ul className="pf-contact">
            {(
              [
                ['Email', p.contact.email],
                ['GitHub', p.github],
                ['LinkedIn', p.linkedin],
                ['Résumé', p.resume],
              ] as const
            )
              .filter(([, l]) => hasLink(l))
              .map(([name, l]) => (
                <li key={name}>
                  {name}: <ContentLink link={l} />
                </li>
              ))}
            {p.contact.extra.filter(hasLink).map((l) => (
              <li key={l.label}>
                <ContentLink link={l} />
              </li>
            ))}
          </ul>
        </section>

        <footer className="pf-footer">
          <p>
            © {new Date().getFullYear()} {content.ownerName}. All art and audio are original and generated in code.
          </p>
          {onClose && (
            <button className="btn btn-primary btn-small" onClick={onClose}>
              ◀ BACK TO THE ROAD
            </button>
          )}
        </footer>
      </div>
    </div>
  );
}

function scrollTo(e: MouseEvent, id: string) {
  // Keep the #portfolio hash intact; scroll inside the overlay instead.
  e.preventDefault();
  const el = document.getElementById(`pf-${id}`);
  el?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  if (el) {
    el.setAttribute('tabindex', '-1');
    el.focus({ preventScroll: true });
  }
}
