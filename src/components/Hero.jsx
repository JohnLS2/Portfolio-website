import { useReducedMotion } from 'motion/react';
import { profile } from '../data/content';
import PixelGalaxy from './PixelGalaxy';
import { BlurFade } from './ui/blur-fade';
import { BorderBeam } from './ui/border-beam';
import { ShimmerButton } from './ui/shimmer-button';

// The page's one orchestrated entrance: hero lines fade in, one after another.
const step = (i) => 0.08 + i * 0.09;

export default function Hero({ onUniverse }) {
  const reduce = useReducedMotion();
  return (
    <section className="hero wrap" id="top" aria-labelledby="hero-name">
      <div className="hero__text">
        <BlurFade delay={step(0)}>
          <p className="hero__status"><span className="hero__dot" aria-hidden="true" />{profile.status}</p>
        </BlurFade>
        <BlurFade delay={step(1)}>
          <h1 id="hero-name" className="hero__name">{profile.name}</h1>
          <p className="hero__title">{profile.title}</p>
        </BlurFade>
        <BlurFade delay={step(2)}>
          <p className="hero__statement">{profile.statement}</p>
          <p className="hero__where">Based in {profile.location}, Philippines</p>
        </BlurFade>
        <BlurFade delay={step(3)} className="hero__cta-block">
          <div className="hero__actions">
            <ShimmerButton href="#work" className="hero__shimmer" background="#6A3FD1" shimmerColor="#FFE7FF" shimmerDuration="2.6s">
              See my work
            </ShimmerButton>
            {profile.resumeUrl && <a className="btn" href={profile.resumeUrl} target="_blank" rel="noopener">View résumé</a>}
            <a className="btn" href="#contact">Contact me</a>
          </div>
          <ul className="hero__socials">
            {profile.socials.map((s) => <li key={s.label}><a href={s.url} target="_blank" rel="noopener">{s.label}</a></li>)}
          </ul>
        </BlurFade>
      </div>

      <BlurFade delay={step(2)} className="hero__portal-wrap">
        <button type="button" className="hero__portal" onClick={onUniverse}>
          <PixelGalaxy />
          <span className="hero__legend" aria-hidden="true">
            <span><i className="hero__swatch hero__swatch--pro" />Professional world</span>
            <span><i className="hero__swatch hero__swatch--fun" />Creative world</span>
          </span>
          <span className="hero__portal-cta">Explore my universe <small>3D, in progress</small></span>
          {!reduce && <BorderBeam size={90} duration={9} colorFrom="#FF8BD8" colorTo="#9B5CFF" borderWidth={1.5} />}
        </button>
      </BlurFade>
    </section>
  );
}
