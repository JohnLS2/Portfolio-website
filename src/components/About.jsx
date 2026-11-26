import { about, profile } from '../data/content';

export default function About() {
  return (
    <section className="section" id="about" aria-labelledby="about-title">
      <div className="wrap about">
        <h2 id="about-title">About me</h2>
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
