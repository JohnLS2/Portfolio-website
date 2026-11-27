import { useReducedMotion } from 'motion/react';
import { about, profile } from '../data/content';
import { BorderBeam } from './ui/border-beam';
import Coin from './Coin';

// Photo on the left; heading, text and résumé button as one block, centred against it.
export default function About() {
  const photo = profile.showPhoto && profile.photo;
  const reduce = useReducedMotion();
  return (
    <section className="section" id="about" aria-labelledby="about-title">
      <div className={`wrap about${photo ? '' : ' about--no-photo'}`}>
        {photo && (
          <div className="about__aside">
            <figure className="about__photo">
              <img src={profile.photo} alt="John Leonard Salas" width="843" height="1264" loading="lazy" decoding="async" />
              {/* The same travelling border light as the galaxy card in the hero. */}
              {!reduce && <BorderBeam size={110} duration={8} colorFrom="#FF8BD8" colorTo="#9B5CFF" borderWidth={2} />}
            </figure>
            <p className="about__badge"><span className="about__badge-dot" aria-hidden="true" />Computer Science Student</p>
          </div>
        )}
        <div className="about__body">
          <h2 id="about-title">About me</h2>
          {about.map((p) => <p key={p.slice(0, 24)}>{p}</p>)}
          {profile.resumeUrl && (
            <p className="about__cta">
              <a className="btn" href={profile.resumeUrl} target="_blank" rel="noopener">View my résumé</a>
              <Coin id="about" className="coin--about" />
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
