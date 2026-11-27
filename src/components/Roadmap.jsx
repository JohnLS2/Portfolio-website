import { useEffect, useState } from 'react';
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';

// Section ids on the page, top to bottom, and the name shown in the roadmap.
const STOPS = [
  ['top', 'Intro'],
  ['about', 'About'],
  ['work', 'Work'],
  ['more-work', 'More work'],
  ['stack', 'Stack'],
  ['journey', 'Journey'],
  ['certificates', 'Certificates'],
  ['contact', 'Contact'],
];
const ANCHOR_OFFSET = 72; // matches .section scroll-margin-top, so a star lights up exactly when its link lands
const EPS = 0.002;

// Where each section sits along the scroll, as 0..1. Stars are placed there, so the comet
// reaches a star at the moment its section arrives at the top of the screen.
// Uses layout positions (offsetTop), not on-screen boxes: while the page is being pulled into the
// black hole it is scaled and spun, and on-screen boxes would bunch every star together.
function pageTop(el) {
  let y = 0;
  for (let n = el; n; n = n.offsetParent) y += n.offsetTop;
  return y;
}

function measure() {
  const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  return STOPS.map(([id, label]) => {
    const el = document.getElementById(id);
    const top = el ? pageTop(el) - ANCHOR_OFFSET : 0;
    return { id, label, at: Math.min(1, Math.max(0, top / max)) };
  });
}

// Scroll progress, springy unless the visitor prefers reduced motion.
function useProgress() {
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const smooth = useSpring(scrollYProgress, { stiffness: 160, damping: 30, restDelta: 0.001 });
  return [reduce ? scrollYProgress : smooth, scrollYProgress];
}

// Four-point sparkle, used for the section you're in.
const SPARKLE = 'M12 0C12.9 7.6 16.4 11.1 24 12 16.4 12.9 12.9 16.4 12 24 11.1 16.4 7.6 12.9 0 12 7.6 11.1 11.1 7.6 12 0Z';

// A constellation route down the left edge: a comet travels the line as the page scrolls
// and lights each section's star as it arrives.
export default function Roadmap() {
  const [shown, raw] = useProgress();
  const cometTop = useTransform(shown, (v) => `${v * 100}%`);
  const [stops, setStops] = useState(() => STOPS.map(([id, label], i) => ({ id, label, at: i / (STOPS.length - 1) })));
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const update = () => { setStops(measure()); setProgress(raw.get()); };
    update();
    // Page height changes as fonts, images and videos load, so re-measure whenever it does.
    const ro = new ResizeObserver(update);
    ro.observe(document.body);
    window.addEventListener('resize', update);
    return () => { ro.disconnect(); window.removeEventListener('resize', update); };
  }, [raw]);

  useMotionValueEvent(raw, 'change', setProgress);

  // The current section is the last star the comet has reached.
  const current = stops.reduce((cur, s) => (progress >= s.at - EPS ? s.id : cur), stops[0].id);

  return (
    <nav className="roadmap" aria-label="Page roadmap">
      <div className="roadmap__track" aria-hidden="true">
        <motion.div className="roadmap__fill" style={{ scaleY: shown }} />
      </div>
      <motion.span className="roadmap__comet" style={{ top: cometTop }} aria-hidden="true" />
      <ol className="roadmap__stops">
        {stops.map((s) => (
          <li
            key={s.id}
            className="roadmap__stop"
            style={{ top: `${s.at * 100}%` }}
            data-passed={progress >= s.at - EPS || undefined}
            data-current={s.id === current || undefined}
          >
            <a href={`#${s.id}`} aria-current={s.id === current ? 'location' : undefined}>
              <span className="roadmap__star" aria-hidden="true">
                <svg viewBox="0 0 24 24"><path d={SPARKLE} /></svg>
              </span>
              <span className="roadmap__label">{s.label}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

// Where the sidebar doesn't fit (phones, small laptops): a thin progress line under the nav.
export function ScrollBar() {
  const [shown] = useProgress();
  return <motion.span className="scrollbar" style={{ scaleX: shown }} aria-hidden="true" />;
}
