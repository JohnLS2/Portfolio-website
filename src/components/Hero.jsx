import { useRef } from 'react';
import { useReducedMotion } from 'motion/react';
import { profile } from '../data/content';
import CardPointer from './CardPointer';
import PixelGalaxy from './PixelGalaxy';
import Peeker from './Peeker';
import SocialLinks from './SocialLinks';
import { BlurFade } from './ui/blur-fade';
import { BorderBeam } from './ui/border-beam';
import { ShimmerButton } from './ui/shimmer-button';

// The page's one orchestrated entrance: hero lines fade in, one after another.
const step = (i) => 0.08 + i * 0.09;

export default function Hero({ onUniverse, onPreload }) {
  const reduce = useReducedMotion();
  const portal = useRef(null);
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
        </BlurFade>
        <BlurFade delay={step(3)} className="hero__cta-block">
          <div className="hero__actions">
            <ShimmerButton href="#work" className="hero__shimmer" background="#6A3FD1" shimmerColor="#FFE7FF" shimmerDuration="2.6s">
              See my work
            </ShimmerButton>
            {profile.resumeUrl && <a className="btn" href={profile.resumeUrl} target="_blank" rel="noopener">View résumé</a>}
          </div>
          <SocialLinks className="hero__socials" />
        </BlurFade>
      </div>

      <BlurFade delay={step(2)} className="hero__portal-wrap">
        <Peeker onOpen={onUniverse} />
        <button type="button" ref={portal} className="hero__portal" onClick={onUniverse} onPointerEnter={onPreload} onFocus={onPreload} onTouchStart={onPreload}>
          <PixelGalaxy />
          <span className="hero__legend" aria-hidden="true">
            <span><i className="hero__swatch hero__swatch--pro" />Professional world</span>
            <span><i className="hero__swatch hero__swatch--fun" />Creative world</span>
          </span>
          <span className="hero__portal-cta">Explore my universe</span>
          {!reduce && <BorderBeam size={90} duration={9} colorFrom="#FF8BD8" colorTo="#9B5CFF" borderWidth={1.5} />}
        </button>
        <CardPointer target={portal} />
      </BlurFade>
    </section>
  );
}
