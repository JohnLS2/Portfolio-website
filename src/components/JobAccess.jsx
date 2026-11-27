import { useEffect, useRef, useState } from 'react';
import { useInView, useReducedMotion } from 'motion/react';
import NumberFlow from '@number-flow/react';
import { Collapsible } from '@base-ui/react/collapsible';
import { jobAccess } from '../data/content';
import { AnimatedBeam } from './ui/animated-beam';
import { MagicCard } from './ui/magic-card';
import ZoomImage from './ZoomImage';
import ZoomVideo from './ZoomVideo';

function Facts() {
  const ref = useRef(null);
  const seen = useInView(ref, { once: true, margin: '-80px' });
  return (
    <dl className="ja-facts" ref={ref}>
      {jobAccess.facts.map((f) => (
        <div key={f.label}>
          <dt><NumberFlow value={seen ? f.value : 0} /></dt>
          <dd>{f.label}</dd>
        </div>
      ))}
    </dl>
  );
}

function Shot({ app }) {
  if (app.video) {
    return <ZoomVideo video={app.video} title={`Job ACcess ${app.name.toLowerCase()} showcase`} className="ja-shot ja-shot--video" />;
  }
  if (!app.image) {
    // No screenshot yet: a typographic cover, so the gap looks intentional.
    return <div className={`ja-shot ja-shot--type ja-shot--${app.imageShape}`} aria-hidden="true"><span>{app.name}</span></div>;
  }
  return <ZoomImage src={app.image} thumb={app.thumb} alt={app.imageAlt} title={`Job ACcess ${app.name.toLowerCase()}`} className={`ja-shot ja-shot--${app.imageShape}`} />;
}

// The first two points show; the rest and the tech stack open with "Show more".
const SHOWN = 2;
function AppDetails({ app }) {
  return (
    <Collapsible.Root className="ja-more">
      <ul className="ja-app__points">{app.points.slice(0, SHOWN).map((p) => <li key={p}>{p}</li>)}</ul>
      <Collapsible.Panel className="ja-more__panel">
        {app.points.length > SHOWN && <ul className="ja-app__points">{app.points.slice(SHOWN).map((p) => <li key={p}>{p}</li>)}</ul>}
        <ul className="chips" aria-label="Built with">{app.stack.map((s) => <li key={s}>{s}</li>)}</ul>
      </Collapsible.Panel>
      <Collapsible.Trigger className="ja-more__toggle">
        <span className="ja-more__closed">Show more</span>
        <span className="ja-more__open">Show less</span>
        <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M3.5 6l4.5 4.5L12.5 6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </Collapsible.Trigger>
    </Collapsible.Root>
  );
}

// One animated beam from an app card down into the shared backend.
function Beam({ container, from, to, curve, delay, reduce }) {
  return (
    <AnimatedBeam
      containerRef={container}
      fromRef={from}
      toRef={to}
      curvature={curve}
      duration={reduce ? 0 : 4.5}
      delay={delay}
      repeat={reduce ? 0 : Infinity}
      pathColor="var(--accent)"
      pathOpacity={0.28}
      pathWidth={2}
      gradientStartColor="#FF8BD8"
      gradientStopColor="#B996FF"
    />
  );
}

// Beams only make sense when the three cards sit side by side above the backend.
function useWide() {
  const [wide, setWide] = useState(() => window.matchMedia('(min-width: 961px)').matches);
  useEffect(() => {
    const m = window.matchMedia('(min-width: 961px)');
    const on = () => setWide(m.matches);
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, []);
  return wide;
}

export default function JobAccess() {
  const { apps, backend } = jobAccess;
  const container = useRef(null);
  const hub = useRef(null);
  const a0 = useRef(null), a1 = useRef(null), a2 = useRef(null);
  const anchorFor = (i) => (i === 0 ? a0 : i === 1 ? a1 : a2);
  const wide = useWide();
  const reduce = useReducedMotion();

  return (
    <section className="section" id="work" aria-labelledby="ja-title">
      <div className="wrap">
        <div className="section-head ja-head">
          <p className="ja-stage">{jobAccess.stage}</p>
          <h2 id="ja-title">{jobAccess.name}</h2>
          <p className="ja-tagline">{jobAccess.tagline}</p>
          <p>{jobAccess.summary}</p>
          <p className="ja-role"><strong>My role:</strong> {jobAccess.role}</p>
          {jobAccess.live && (
            <p className="ja-live">
              <a className="btn btn--primary" href={jobAccess.live} target="_blank" rel="noopener">Visit jobaccess.app</a>
              <span>The live employer portal. The job seeker app downloads from there too.</span>
            </p>
          )}
        </div>
        <Facts />

        <div className="ja-system" ref={container}>
          <ol className="ja-apps" aria-label="The three apps in Job ACcess">
            {apps.map((app, i) => (
              <li key={app.id} className="ja-app-wrap">
                <MagicCard className="ja-app" gradientSize={260} gradientColor="rgba(155, 92, 255, 0.16)" gradientFrom="#B996FF" gradientTo="#FF8BD8">
                  <Shot app={app} />
                  <div className="ja-app__body">
                    <h3>{app.name}</h3>
                    <p className="ja-app__platform">{app.platform}</p>
                    <AppDetails app={app} />
                  </div>
                </MagicCard>
                <span className="ja-anchor" ref={anchorFor(i)} aria-hidden="true" />
              </li>
            ))}
          </ol>

          <div className="ja-backend">
            <span className="ja-hub" ref={hub} aria-hidden="true" />
            <div className="ja-backend__box">
              <h3>{backend.name}</h3>
              <p>All three apps read and write the same data, so a hire made in the employer portal shows up on the admin dashboard instantly.</p>
              <ul className="chips" aria-label="Backend">{backend.parts.map((s) => <li key={s}>{s}</li>)}</ul>
              <p className="ja-backend__services">Connected services: {backend.services.join(', ')}.</p>
            </div>
          </div>

          {wide && (
            <>
              <Beam container={container} from={a0} to={hub} curve={-24} delay={0} reduce={reduce} />
              <Beam container={container} from={a1} to={hub} curve={0} delay={0.6} reduce={reduce} />
              <Beam container={container} from={a2} to={hub} curve={-24} delay={1.2} reduce={reduce} />
            </>
          )}
        </div>

      </div>
    </section>
  );
}
