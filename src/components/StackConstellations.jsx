import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  siReact, siJavascript, siHtml5, siCss, siTailwindcss, siVite, siBootstrap, siFlutter, siDart,
  siFirebase, siNodedotjs, siExpress, siMysql, siFigma, siGit, siGithub, siVercel, siGithubpages,
  siClaude, siGooglegemini,
} from 'simple-icons';
import { constellations } from '../data/content';
import Coin from './Coin';

// Only the logos we use are imported, so the rest of Simple Icons never ships.
const ICONS = {
  siReact, siJavascript, siHtml5, siCss, siTailwindcss, siVite, siBootstrap, siFlutter, siDart,
  siFirebase, siNodedotjs, siExpress, siMysql, siFigma, siGit, siGithub, siVercel, siGithubpages,
  siClaude, siGooglegemini,
};

// Near-black brand colours (Express, GitHub, Vercel) would vanish on the night sky: use the text colour.
function brandColor(hex) {
  const n = parseInt(hex, 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 60 ? 'var(--ink)' : `#${hex}`;
}

function Star({ tool }) {
  const icon = tool.icon && ICONS[tool.icon];
  const color = icon ? brandColor(icon.hex) : 'var(--accent)';
  return (
    <li className="cstar" style={{ left: `${tool.x}%`, top: `${tool.y}%`, '--brand': color }}>
      <span className="cstar__orb">
        {icon
          ? <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d={icon.path} fill={color} /></svg>
          : <span className="cstar__mono" aria-hidden="true">{tool.mono}</span>}
      </span>
      <span className="cstar__name">{tool.name}</span>
    </li>
  );
}

// Track the sky box's real pixel size, so lines are drawn in true coordinates
// (a stretched viewBox breaks the draw-in animation's dash maths).
function useSize() {
  const ref = useRef(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);
  return [ref, size];
}

function Constellation({ group, index, active, onActive }) {
  const reduce = useReducedMotion();
  const [skyRef, { w, h }] = useSize();
  const pt = (i) => ({ x: (group.tools[i].x / 100) * w, y: (group.tools[i].y / 100) * h });
  return (
    <section
      className="constellation"
      data-active={active || undefined}
      onPointerEnter={() => onActive(group.name)}
      onPointerLeave={() => onActive(null)}
      aria-labelledby={`const-${index}`}
    >
      <h3 className="constellation__name" id={`const-${index}`}>{group.name}</h3>
      <div className="constellation__sky" ref={skyRef}>
        <svg className="constellation__lines" width={w} height={h} aria-hidden="true">
          {w > 0 && group.links.map(([a, b], i) => (
            <g key={i}>
              <line className="cline cline--glow" x1={pt(a).x} y1={pt(a).y} x2={pt(b).x} y2={pt(b).y} />
              <motion.line
                className="cline"
                x1={pt(a).x} y1={pt(a).y} x2={pt(b).x} y2={pt(b).y}
                initial={reduce ? false : { pathLength: 0 }}
                whileInView={{ pathLength: 1 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.7, delay: index * 0.15 + i * 0.12, ease: 'easeOut' }}
              />
            </g>
          ))}
        </svg>
        {index === constellations.length - 1 && <Coin id="stack" className="coin--stack" />}
        <ul className="constellation__stars">
          {group.tools.map((t) => <Star key={t.name} tool={t} />)}
        </ul>
      </div>
    </section>
  );
}

export default function StackConstellations() {
  const [active, setActive] = useState(null);
  return (
    <section className="section" id="stack" aria-labelledby="stack-title">
      <div className="wrap">
        <div className="section-head">
          <h2 id="stack-title">What I work with</h2>
          <p>Six constellations, one for each part of how I build. Hover or tap one to trace it.</p>
        </div>
        <div className="constellations" data-has-active={active ? '' : undefined} data-sky-quiet>
          {constellations.map((g, i) => (
            <Constellation key={g.name} group={g} index={i} active={active === g.name} onActive={setActive} />
          ))}
        </div>
      </div>
    </section>
  );
}
