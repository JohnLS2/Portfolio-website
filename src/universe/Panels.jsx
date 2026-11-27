import { useState } from 'react';
import { certificates, constellations, jobAccess, journey, profile } from '../data/content';

// The panels behind each object on the professional world. All content comes from
// src/data/content.js, the same source as the simple page, so nothing is written twice.

function JobPanel() {
  const j = jobAccess;
  return (
    <>
      <p className="u-panel__eyebrow">{j.stage}</p>
      <h2 id="u-panel-title">{j.name}</h2>
      <p className="u-panel__lead">{j.tagline}</p>
      <p>{j.summary}</p>
      <p className="u-panel__role"><strong>My role:</strong> {j.role}</p>
      <dl className="u-facts">
        {j.facts.map((f) => <div key={f.label}><dt>{f.value}</dt><dd>{f.label}</dd></div>)}
      </dl>
      {j.apps.map((app) => (
        <section key={app.id} className="u-app">
          <h3>{app.name} <span>{app.platform}</span></h3>
          {app.video
            ? <video src={app.video.src} poster={app.video.poster} controls playsInline preload="none" />
            : app.image && <img src={app.image} alt={app.imageAlt} loading="lazy" />}
          <ul>{app.points.slice(0, 3).map((p) => <li key={p}>{p}</li>)}</ul>
        </section>
      ))}
      {j.live && <a className="u-btn u-btn--primary" href={j.live} target="_blank" rel="noopener">Visit jobaccess.app</a>}
    </>
  );
}

function StackPanel() {
  return (
    <>
      <p className="u-panel__eyebrow">Stack</p>
      <h2 id="u-panel-title">What I work with</h2>
      {constellations.map((g) => (
        <section key={g.name} className="u-group">
          <h3>{g.name}</h3>
          <ul className="u-chips">{g.tools.map((t) => <li key={t.name}>{t.name}</li>)}</ul>
        </section>
      ))}
    </>
  );
}

function JourneyPanel() {
  return (
    <>
      <p className="u-panel__eyebrow">Journey</p>
      <h2 id="u-panel-title">How I got here</h2>
      <ol className="u-timeline">
        {journey.map((s) => (
          <li key={s.title}>
            {s.when && <span>{s.when}</span>}
            <strong>{s.title}</strong>
            {s.detail && <p>{s.detail}</p>}
          </li>
        ))}
      </ol>
      {certificates.length > 0 && (
        <section className="u-group">
          <h3>Certificates</h3>
          <ul className="u-list">{certificates.map((c) => <li key={c.title}>{c.title} <span>{c.issuer}{c.date ? `, ${c.date}` : ''}</span></li>)}</ul>
        </section>
      )}
    </>
  );
}

function ContactPanel() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(profile.email); setCopied(true); setTimeout(() => setCopied(false), 2000); }
    catch { window.location.href = `mailto:${profile.email}`; }
  };
  const links = profile.socials.filter((s) => !s.url.startsWith('mailto:'));
  return (
    <>
      <p className="u-panel__eyebrow">Contact</p>
      <h2 id="u-panel-title">Let’s talk</h2>
      <p className="u-panel__lead">{profile.status}, on-site or remote.</p>
      <p>I also take freelance UI and graphic design work. Questions about Job ACcess are welcome too.</p>
      <div className="u-email">
        <a href={`mailto:${profile.email}`}>{profile.email}</a>
        <button type="button" className="u-btn" onClick={copy} aria-live="polite">{copied ? 'Copied' : 'Copy email'}</button>
      </div>
      <div className="u-actions">
        {profile.resumeUrl && <a className="u-btn u-btn--primary" href={profile.resumeUrl} target="_blank" rel="noopener">View my résumé</a>}
        {links.map((s) => <a key={s.label} className="u-btn" href={s.url} target="_blank" rel="noopener">{s.label}</a>)}
      </div>
    </>
  );
}

const PANELS = { work: JobPanel, stack: StackPanel, journey: JourneyPanel, contact: ContactPanel };

export default function PanelBody({ id }) {
  const Panel = PANELS[id];
  return Panel ? <Panel /> : null;
}
