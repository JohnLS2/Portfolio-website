import { useEffect, useRef, useState } from 'react';
import { siClaude, siFigma, siGooglegemini } from 'simple-icons';
import { constellations, creative, journey, profile } from '../data/content';
import ZoomImage from '../components/ZoomImage';
import ZoomVideo from '../components/ZoomVideo';
import DeckShell from './DeckShell';
import Coin, { PixelCoin } from '../components/Coin';
import { COIN_TOTAL, resetCoins, useCoins } from '../lib/coins';
import { sfx } from '../lib/sfx';

// The creative world as a retro game: title screen, stage select, pixel dialog boxes.
// Real content only. Gallery and video slots stay "coming soon" until John adds pieces in content.js.

const ICONS = { siClaude, siFigma, siGooglegemini };

// Types its text out like a game dialog (instantly for reduced motion).
function Typed({ text }) {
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

function CoinHud() {
  const n = useCoins().size;
  return (
    <p className="r-hud" aria-label={`Coins found: ${n} of ${COIN_TOTAL}`}>
      <PixelCoin size={16} /><span aria-hidden="true">× {n}/{COIN_TOTAL}</span>
    </p>
  );
}

function Start({ go }) {
  return (
    <>
      <CoinHud />
      <p className="r-eyebrow">Player 1: {profile.name.split(' ')[0]}</p>
      <h2 className="r-title" id="s-title">My creative side</h2>
      <p className="r-dialog"><Typed text={creative.intro} /></p>
      <p className="r-label">Select stage</p>
      <ul className="r-menu">
        {DECK.slice(1).map((s, i) => (
          <li key={s.key}><button type="button" onClick={() => go(i + 1)}><span className="r-menu__arrow" aria-hidden="true">▶</span>{s.title || s.tab}</button></li>
        ))}
      </ul>
    </>
  );
}

function Gallery() {
  const pieces = creative.gallery;
  const empty = Math.max(0, 6 - pieces.length);
  return (
    <>
      <h2 className="r-title" id="s-title">Gallery</h2>
      <p className="r-text">Drawings, paintings and design pieces I’ve made.</p>
      <ul className="r-grid">
        {pieces.map((p) => (
          <li key={p.title} className="r-slot">
            <ZoomImage src={p.image} alt={p.title} title={p.title} className="r-slot__media" />
            <span>{p.kind || p.title}</span>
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

function Interests() {
  const items = creative.interests;
  return (
    <>
      <h2 className="r-title" id="s-title">Things I’m into</h2>
      <p className="r-text">Games, music and shows I keep coming back to.</p>
      <ul className="r-cards">
        {items.map((it) => (
          <li key={it.name} className="r-card">
            <p className="r-card__type"><span aria-hidden="true">{KIND_ICON[it.type] || '★'} </span>{it.type}</p>
            <h3>{it.name}</h3>
            {it.why && <p>{it.why}</p>}
          </li>
        ))}
        {items.length === 0 && ['Game', 'Music', 'Show'].map((t) => (
          <li key={t} className="r-card r-card--empty" aria-label={`${t}: coming soon`}>
            <p className="r-card__type" aria-hidden="true">{KIND_ICON[t]} {t}</p>
            <h3 aria-hidden="true">? ? ?</h3>
          </li>
        ))}
      </ul>
      {items.length === 0 && <p className="r-note">Loading favorites…</p>}
    </>
  );
}

function Now() {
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

function Tool({ tool }) {
  const icon = tool.icon && ICONS[tool.icon];
  return (
    <li className="r-item">
      <span className="r-item__box" aria-hidden="true">
        {icon ? <svg viewBox="0 0 24 24" width="22" height="22"><path d={icon.path} fill={`#${icon.hex}`} /></svg> : <b>{tool.mono}</b>}
      </span>
      <span>{tool.name}</span>
    </li>
  );
}

function AiLab() {
  const group = (name) => constellations.find((g) => g.name === name)?.tools || [];
  const videos = creative.videos;
  return (
    <>
      <h2 className="r-title" id="s-title">AI Lab</h2>
      <p className="r-text">The tools I make visuals and media with.</p>
      <p className="r-label">Items: AI and media</p>
      <ul className="r-items">{group('AI and media').map((t) => <Tool key={t.name} tool={t} />)}</ul>
      <p className="r-label">Items: Design</p>
      <ul className="r-items">{group('Design').map((t) => <Tool key={t.name} tool={t} />)}</ul>
      <p className="r-label">Screens</p>
      <ul className="r-grid r-grid--two">
        {videos.map((v) => (
          <li key={v.title} className="r-slot">
            <ZoomVideo video={{ src: v.src, preview: v.src, poster: v.poster }} title={v.title} className="r-slot__media" />
            <span>{v.tool || v.title}</span>
          </li>
        ))}
        {Array.from({ length: Math.max(0, 2 - videos.length) }, (_, i) => (
          <li key={`screen-${i}`} className="r-slot r-slot--empty" aria-label="Empty screen, AI clip coming soon">
            <span className="r-slot__media r-slot__media--screen" aria-hidden="true"><b>No signal</b></span>
            <span aria-hidden="true">Coming soon</span>
          </li>
        ))}
      </ul>
    </>
  );
}

function Quests() {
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
      <Coin id="fun" className="coin--end" />
    </>
  );
}

function SavePoint() {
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

function Bonus() {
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

const DECK = [
  { key: 'start', tab: 'Start', Body: Start },
  { key: 'gallery', tab: 'Gallery', Body: Gallery },
  { key: 'into', tab: 'Faves', title: 'Things I’m into', Body: Interests },
  { key: 'now', tab: 'Now', Body: Now },
  { key: 'ailab', tab: 'AI Lab', Body: AiLab },
  { key: 'quests', tab: 'Quest log', Body: Quests },
  { key: 'save', tab: 'Save point', Body: SavePoint },
];

const BONUS = { key: 'bonus', tab: 'Bonus', Body: Bonus };

export default function RetroSlides({ index, onIndex }) {
  const all = useCoins().size === COIN_TOTAL;
  const deck = all ? [...DECK, BONUS] : DECK;
  const safe = Math.min(index, deck.length - 1);
  const key = deck[safe].key;
  const last = useRef(null);

  // A fanfare when you reach the Save point or the Bonus stage.
  useEffect(() => { if (key === 'save' || key === 'bonus') sfx.fanfare(); }, [key]);

  // 8-bit blips: hover any control; a chime when a tab, stage or arrow is chosen.
  const onOver = (e) => {
    const el = e.target.closest('button, a');
    if (el && el !== last.current) { last.current = el; sfx.blip(); }
  };
  const onOut = (e) => { if (!e.relatedTarget || !e.currentTarget.contains(e.relatedTarget)) last.current = null; };
  const onClick = (e) => { if (e.target.closest('.slides__tab, .r-menu button, .slides__arrow, .slides__next')) sfx.select(); };

  return (
    <div className="retro-sfx" onPointerOver={onOver} onPointerOut={onOut} onClick={onClick}>
      <DeckShell deck={deck} index={safe} onIndex={onIndex} label="Creative world stages" className="retro" />
    </div>
  );
}
