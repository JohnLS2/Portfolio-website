import { useEffect, useState } from 'react';
import { siClaude, siFigma, siGooglegemini } from 'simple-icons';
import { constellations, creative, journey, profile } from '../data/content';
import ZoomImage from '../components/ZoomImage';
import ZoomVideo from '../components/ZoomVideo';
import DeckShell from './DeckShell';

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

function Start({ go }) {
  const stages = ['Gallery', 'AI Lab', 'Quest log', 'Save point'];
  return (
    <>
      <p className="r-eyebrow">Player 1: {profile.name.split(' ')[0]}</p>
      <h2 className="r-title" id="s-title">My creative side</h2>
      <p className="r-dialog"><Typed text={creative.intro} /></p>
      <p className="r-label">Select stage</p>
      <ul className="r-menu">
        {stages.map((s, i) => (
          <li key={s}><button type="button" onClick={() => go(i + 1)}><span className="r-menu__arrow" aria-hidden="true">▶</span>{s}</button></li>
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
      <p className="r-text">Posters, logos and social media graphics from my freelance design work.</p>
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

const DECK = [
  { key: 'start', tab: 'Start', Body: Start },
  { key: 'gallery', tab: 'Gallery', Body: Gallery },
  { key: 'ailab', tab: 'AI Lab', Body: AiLab },
  { key: 'quests', tab: 'Quest log', Body: Quests },
  { key: 'save', tab: 'Save point', Body: SavePoint },
];

export default function RetroSlides({ index, onIndex }) {
  return <DeckShell deck={DECK} index={index} onIndex={onIndex} label="Creative world stages" className="retro" />;
}
