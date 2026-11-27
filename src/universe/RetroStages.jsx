import { useEffect, useState } from 'react';
import { creative, journey, profile } from '../data/content';
import ZoomImage from '../components/ZoomImage';
import { PixelCoin } from '../components/Coin';
import { COIN_TOTAL, resetCoins, useCoins } from '../lib/coins';

// The contents of each object in John's pixel room (the creative world), shown in retro dialogs.
// Real content only: empty gallery slots say "coming soon" until John adds pieces in content.js.

// Types its text out like a game dialog (instantly for reduced motion).
export function Typed({ text }) {
  const [n, setN] = useState(() => (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? text.length : 0));
  useEffect(() => {
    if (n >= text.length) return undefined;
    const id = setTimeout(() => setN(n + 1), 28);
    return () => clearTimeout(id);
  }, [n, text]);
  return (
    <>
      <span aria-hidden="true">{text.slice(0, n)}<span className="r-cursor">_</span></span>
      <span className="visually-hidden">{text}</span>
    </>
  );
}

export function CoinHud() {
  const n = useCoins().size;
  return (
    <p className="r-hud" aria-label={`Coins found: ${n} of ${COIN_TOTAL}`}>
      <PixelCoin size={16} /><span aria-hidden="true">× {n}/{COIN_TOTAL}</span>
    </p>
  );
}

export function Gallery() {
  const pieces = creative.gallery;
  const empty = Math.max(0, 3 - pieces.length); // a few "coming soon" slots only while the wall is bare
  return (
    <>
      <h2 className="r-title" id="s-title">Gallery</h2>
      <p className="r-text">Drawings, paintings and design pieces I’ve made.</p>
      <ul className="r-grid">
        {pieces.map((p) => (
          <li key={p.title} className="r-slot">
            <ZoomImage src={p.image} thumb={p.thumb} alt={p.title} title={p.title} className="r-slot__media" />
            <span className="r-slot__title">{p.title}</span>
            {p.kind && <span className="r-slot__kind">{p.kind}</span>}
          </li>
        ))}
        {Array.from({ length: empty }, (_, i) => (
          <li key={`empty-${i}`} className="r-slot r-slot--empty" aria-label="Empty slot, coming soon">
            <span className="r-slot__media" aria-hidden="true"><b>?</b></span>
            <span aria-hidden="true">Empty slot</span>
          </li>
        ))}
      </ul>
      {pieces.length === 0 && <p className="r-note">New pieces loading soon.</p>}
    </>
  );
}

const KIND_ICON = { Game: '▲', Music: '♪', Show: '▶' };

// Favorites, grouped into one card per kind (Games, Music, Shows).
const KINDS = [['Game', 'Games'], ['Music', 'Music'], ['Show', 'Shows']];
export function Interests() {
  const items = creative.interests;
  return (
    <>
      <h2 className="r-title" id="s-title">Things I’m into</h2>
      <p className="r-text">Games, music and shows I keep coming back to.</p>
      <ul className="r-cards">
        {KINDS.map(([type, heading]) => {
          const list = items.filter((it) => it.type === type);
          return (
            <li key={type} className={list.length ? 'r-card' : 'r-card r-card--empty'}>
              <p className="r-card__type"><span aria-hidden="true">{KIND_ICON[type]} </span>{heading}</p>
              {list.length ? (
                <ul className="r-card__list">
                  {list.map((it) => <li key={it.name}><span className="r-card__name">{it.name}</span>{it.why && <span className="r-card__why">{it.why}</span>}</li>)}
                </ul>
              ) : <h3 aria-label="Coming soon">? ? ?</h3>}
            </li>
          );
        })}
      </ul>
    </>
  );
}

export function Now() {
  const rows = creative.now;
  return (
    <>
      <h2 className="r-title" id="s-title">Now</h2>
      <p className="r-text">What I’m up to these days.</p>
      <ul className="r-stats">
        {(rows.length ? rows : [{ label: 'Learning' }, { label: 'Playing' }, { label: 'Watching' }]).map((r) => (
          <li key={r.label} className="r-stat">
            <span className="r-stat__label">{r.label}</span>
            <span className="r-stat__value">{r.value || '???'}</span>
          </li>
        ))}
      </ul>
    </>
  );
}

export function Quests() {
  const quests = journey.filter((j) => j.quest).slice().reverse();
  return (
    <>
      <h2 className="r-title" id="s-title">Quest log</h2>
      <ul className="r-quests">
        {quests.map((q) => {
          const active = /now/i.test(q.when || '');
          return (
            <li key={q.title} className="r-quest">
              <p className="r-quest__head"><span>{q.title}</span><b data-active={active || undefined}>{active ? 'In progress' : 'Complete'}</b></p>
              {q.when && <p className="r-quest__when">{q.when}</p>}
              {q.detail && <p className="r-quest__detail">{q.detail}</p>}
            </li>
          );
        })}
      </ul>
    </>
  );
}

export function SavePoint() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(profile.email); setCopied(true); setTimeout(() => setCopied(false), 2000); }
    catch { window.location.href = `mailto:${profile.email}`; }
  };
  return (
    <>
      <h2 className="r-title" id="s-title">Save point</h2>
      <p className="r-dialog">Need graphics, a logo or a UI design? I take freelance work. Send a message and let’s team up.</p>
      <p className="r-email"><a href={`mailto:${profile.email}`}>{profile.email}</a></p>
      <div className="r-actions">
        <button type="button" className="r-btn" onClick={copy} aria-live="polite"><span aria-hidden="true">▶ </span>{copied ? 'Copied' : 'Copy email'}</button>
        {profile.resumeUrl && <a className="r-btn r-btn--ghost" href={profile.resumeUrl} target="_blank" rel="noopener">View résumé</a>}
      </div>
    </>
  );
}

export function Bonus() {
  return (
    <>
      <h2 className="r-title" id="s-title">Bonus stage</h2>
      <div className="r-trophy" aria-hidden="true">
        <span className="r-spark r-spark--1">✦</span><span className="r-spark r-spark--2">✦</span><span className="r-spark r-spark--3">✦</span>
        <PixelCoin size={96} />
      </div>
      <p className="r-dialog">You found all {COIN_TOTAL} coins. Thanks for exploring every corner of my universe!</p>
      <p className="r-note">This whole site was designed by me and built with AI-assisted tools.</p>
      <div className="r-actions">
        <button type="button" className="r-btn r-btn--ghost" onClick={resetCoins}><span aria-hidden="true">▶ </span>Hide the coins again</button>
      </div>
    </>
  );
}
