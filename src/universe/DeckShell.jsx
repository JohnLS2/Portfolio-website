import { useEffect, useRef } from 'react';
import { profile } from '../data/content';

// The frame shared by both worlds' slide decks: tab bar, scrolling slide, prev/next, footer line.
// deck: [{ key, tab, Body }]. Each Body gets go(i) to jump to another slide.
const Arrow = ({ flip }) => (
  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" style={flip ? { transform: 'scaleX(-1)' } : undefined}>
    <path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export default function DeckShell({ deck, index, onIndex, label, className = '' }) {
  const s = deck[index];
  const Body = s.Body;
  const tabRefs = useRef([]);
  const scroller = useRef(null);
  const first = useRef(true);
  const go = (i) => onIndex(Math.max(0, Math.min(deck.length - 1, i)));

  // Each new slide starts at its top. Focus the active tab on arrival so keyboard users land in the deck.
  useEffect(() => {
    scroller.current?.scrollTo(0, 0);
    if (first.current) { first.current = false; tabRefs.current[index]?.focus({ preventScroll: true }); }
  }, [index]);

  // Arrow keys move between tabs (standard tab-list behaviour).
  const onTabKey = (e) => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!d) return;
    e.preventDefault(); e.stopPropagation();
    const n = (index + d + deck.length) % deck.length;
    onIndex(n); tabRefs.current[n]?.focus();
  };

  return (
    <div className={`slides ${className}`}>
      <div className="slides__tabs" role="tablist" aria-label={label} onKeyDown={onTabKey}>
        {deck.map((t, i) => (
          <button
            key={t.key}
            ref={(el) => { tabRefs.current[i] = el; }}
            type="button"
            role="tab"
            id={`s-tab-${t.key}`}
            aria-selected={i === index}
            aria-controls="s-panel"
            tabIndex={i === index ? 0 : -1}
            className="slides__tab"
            onClick={() => onIndex(i)}
          >
            {t.tab}
          </button>
        ))}
      </div>

      <section className="slides__panel" id="s-panel" role="tabpanel" aria-labelledby={`s-tab-${s.key}`}>
        <div className="slides__scroll" ref={scroller}>
          <article key={s.key} className={`slide slide--${s.key}`}><Body go={go} /></article>
        </div>
        <div className="slides__nav">
          <button type="button" className="slides__arrow" onClick={() => go(index - 1)} disabled={index === 0} aria-label="Previous slide"><Arrow flip /></button>
          <span className="slides__count" aria-hidden="true">{String(index + 1).padStart(2, '0')} / {String(deck.length).padStart(2, '0')}</span>
          <button type="button" className="slides__arrow" onClick={() => go(index + 1)} disabled={index === deck.length - 1} aria-label="Next slide"><Arrow /></button>
          {index < deck.length - 1 && (
            <button type="button" className="slides__next" onClick={() => go(index + 1)}>Next: {deck[index + 1].tab}</button>
          )}
        </div>
        <p className="slides__foot">
          <a href={`mailto:${profile.email}`}>{profile.email}</a>
          <span aria-hidden="true" />
          {profile.resumeUrl && <a href={profile.resumeUrl} target="_blank" rel="noopener">View résumé</a>}
        </p>
      </section>
    </div>
  );
}
