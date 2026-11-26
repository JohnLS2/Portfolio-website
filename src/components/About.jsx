import { about, profile } from '../data/content';

// Photo on the left; heading, text and résumé button as one block, centred against it.
export default function About() {
  const photo = profile.showPhoto && profile.photo;
  return (
    <section className="section" id="about" aria-labelledby="about-title">
      <div className={`wrap about${photo ? '' : ' about--no-photo'}`}>
        {photo && (
          <figure className="about__photo">
            <img src={profile.photo} alt="John Leonard Salas" width="843" height="1264" loading="lazy" decoding="async" />
          </figure>
        )}
        <div className="about__body">
          <h2 id="about-title">About me</h2>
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
