import { useState } from 'react';
import { certificates, constellations, jobAccess, journey, otherWork, profile } from '../data/content';
import ZoomImage from '../components/ZoomImage';
import ZoomVideo from '../components/ZoomVideo';
import DeckShell from './DeckShell';
import Coin from '../components/Coin';

// The professional world as a slide deck (layout ideas from a Canva space deck: pill tabs,
// huge thin titles, fact lines with rules, framed tiles, prev/next arrows, a footer line).
// The 3D planet sits on the right; the slides sit on the left. Content comes from content.js.


// A row with a label on the left, a value on the right and a rule beneath (the deck's fact lines).
function Row({ label, value, onClick }) {
  const inner = <><span className="s-row__label">{label}</span>{value && <span className="s-row__value">{value}</span>}</>;
  return onClick
    ? <li><button type="button" className="s-row s-row--link" onClick={onClick}>{inner}</button></li>
    : <li className="s-row">{inner}</li>;
}

function Overview({ go }) {
  return (
    <>
      <h2 className="s-title" id="s-title">My professional side</h2>
      <p className="s-sub">{profile.title}</p>
      <ul className="s-rows s-rows--menu">
        {DECK.slice(1).map((s, i) => <Row key={s.key} label={s.tab} onClick={() => go(i + 1)} />)}
      </ul>
      <p className="s-italic">{profile.status}</p>
    </>
  );
}

function Work() {
  const j = jobAccess;
  return (
    <>
      <p className="s-eyebrow">{j.stage}</p>
      <h2 className="s-title" id="s-title">{j.name}</h2>
      <ul className="s-rows">
        {j.facts.map((f) => <Row key={f.label} label={f.label} value={f.value} />)}
      </ul>
      <p>{j.summary}</p>
      <div className="s-tiles">
        {j.apps.map((app) => (
          <figure key={app.id} className="s-tile">
            {app.video
              ? <ZoomVideo video={app.video} title={`Job ACcess ${app.name.toLowerCase()} showcase`} className="s-tile__media" />
              : <ZoomImage src={app.image} thumb={app.thumb} alt={app.imageAlt} title={`Job ACcess ${app.name.toLowerCase()}`} className="s-tile__media" />}
            <figcaption>{app.name}</figcaption>
          </figure>
        ))}
      </div>
      {j.live && <a className="s-btn" href={j.live} target="_blank" rel="noopener">Visit jobaccess.app</a>}
    </>
  );
}

function More() {
  return (
    <>
      <h2 className="s-title" id="s-title">More work</h2>
      <div className="s-projects">
        {otherWork.map((w) => (
          <article key={w.name} className="s-project">
            {w.image && <ZoomImage src={w.image} thumb={w.thumb} alt={w.imageAlt} title={w.name} className="s-tile__media" />}
            <div className="s-project__text">
              <h3>{w.name}</h3>
              <p className="s-project__kind">{w.kind}</p>
              <p>{w.summary}</p>
              {(w.live || w.code) && (
                <a className="s-link" href={w.live || w.code} target="_blank" rel="noopener">
                  {w.live ? 'Visit site' : 'View code'} <span aria-hidden="true">↗</span>
                </a>
              )}
            </div>
          </article>
        ))}
      </div>
    </>
  );
}

function Stack() {
  return (
    <>
      <h2 className="s-title" id="s-title">My stack</h2>
      <ul className="s-rows s-rows--wide">
        {constellations.map((g) => <Row key={g.name} label={g.name} value={g.tools.map((t) => t.name).join(', ')} />)}
      </ul>
    </>
  );
}

function Journey() {
  return (
    <>
      <h2 className="s-title" id="s-title">My journey</h2>
      <ul className="s-rows s-rows--wide">
        {journey.map((s) => <Row key={s.title} label={s.title} value={s.when} />)}
      </ul>
      {certificates.length > 0 && (
        <>
          <h3 className="s-minor">Certificates</h3>
          <ul className="s-rows s-rows--small">
            {certificates.map((c) => <Row key={c.title} label={c.title} value={c.date} />)}
          </ul>
        </>
      )}
    </>
  );
}

function Contact() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(profile.email); setCopied(true); setTimeout(() => setCopied(false), 2000); }
    catch { window.location.href = `mailto:${profile.email}`; }
  };
  const links = profile.socials.filter((s) => !s.url.startsWith('mailto:'));
  return (
    <>
      <h2 className="s-title" id="s-title">Let’s talk</h2>
      <p className="s-sub">{profile.status}, on-site or remote. I also take freelance UI and graphic design work.</p>
      <div className="s-email">
        <a href={`mailto:${profile.email}`}>{profile.email}</a>
        <button type="button" className="s-btn s-btn--ghost" onClick={copy} aria-live="polite">{copied ? 'Copied' : 'Copy email'}</button>
      </div>
      <div className="s-actions">
        {profile.resumeUrl && <a className="s-btn" href={profile.resumeUrl} target="_blank" rel="noopener">View my résumé</a>}
        {links.map((s) => <a key={s.label} className="s-btn s-btn--ghost" href={s.url} target="_blank" rel="noopener">{s.label}</a>)}
      </div>
      <Coin id="pro" className="coin--end" />
    </>
  );
}

const DECK = [
  { key: 'overview', tab: 'Overview', Body: Overview },
  { key: 'work', tab: 'Work', Body: Work },
  { key: 'more', tab: 'More work', Body: More },
  { key: 'stack', tab: 'Stack', Body: Stack },
  { key: 'journey', tab: 'Journey', Body: Journey },
  { key: 'contact', tab: 'Contact', Body: Contact },
];

export default function ProSlides({ index, onIndex }) {
  return <DeckShell deck={DECK} index={index} onIndex={onIndex} label="Professional world sections" />;
}
