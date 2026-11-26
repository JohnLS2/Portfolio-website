import { about, profile } from '../data/content';

export default function About() {
  return (
    <section className="section" id="about" aria-labelledby="about-title">
      <div className="wrap about">
        <div className="about__side">
          <h2 id="about-title">About me</h2>
          {/* TRIAL (2026-11-27): John is deciding whether to keep the photo. Set showPhoto to false in content.js to hide it. */}
          {profile.showPhoto && profile.photo && (
            <figure className="about__photo">
              <img src={profile.photo} alt="John Leonard Salas" width="843" height="1264" loading="lazy" decoding="async" />
            </figure>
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
