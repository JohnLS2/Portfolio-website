import { useState } from 'react';
import { about, profile } from '../data/content';

export default function About() {
  const [pick, setPick] = useState(1); // TEMPORARY: John is choosing a photo grade
  const photo = profile.photoOptions?.find((o) => o.n === pick)?.src || profile.photo;
  return (
    <section className="section" id="about" aria-labelledby="about-title">
      <div className="wrap about">
        <div className="about__side">
          <h2 id="about-title">About me</h2>
          {/* TRIAL (2026-11-27): John is deciding whether to keep the photo. Set showPhoto to false in content.js to hide it. */}
          {profile.showPhoto && profile.photo && (
            <figure className="about__photo">
              <img src={photo} alt="John Leonard Salas" width="900" height="1350" loading="lazy" decoding="async" />
            </figure>
          )}
          {profile.showPhoto && profile.photoOptions && (
            <div className="photo-pick" role="group" aria-label="Photo grade (temporary)">
              {profile.photoOptions.map((o) => (
                <button key={o.n} type="button" data-on={pick === o.n || undefined} onClick={() => setPick(o.n)}><b>{o.n}</b> {o.name}</button>
              ))}
            </div>
          )}
        </div>
        <div className="about__body">
          {about.map((p) => <p key={p.slice(0, 24)}>{p}</p>)}
          {profile.resumeUrl && (
            <p className="about__cta">
              <a className="btn" href={profile.resumeUrl} target="_blank" rel="noopener">View my résumé (PDF)</a>
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
