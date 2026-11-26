import { useId } from 'react';
import { flushSync } from 'react-dom';
import { useTheme } from '../hooks/useTheme';

// Sun ↔ moon icon that morphs: the rays spin away and a shadow slides over the disc to make a crescent.
// It shows the theme you'll switch to (sun while dark, moon while light).
function SunMoon({ moon }) {
  const id = useId();
  return (
    <svg className="tt-icon" data-moon={moon || undefined} viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
      <mask id={id}>
        <rect width="24" height="24" fill="#fff" />
        <circle className="tt-cut" cx="17" cy="7" r="7" fill="#000" />
      </mask>
      <circle className="tt-core" cx="12" cy="12" r="9" fill="currentColor" mask={`url(#${id})`} />
      <g className="tt-rays" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
          <line key={a} x1="12" y1="1.8" x2="12" y2="3.6" transform={`rotate(${a} 12 12)`} />
        ))}
      </g>
    </svg>
  );
}

export default function ThemeToggle() {
  const [theme, toggle] = useTheme();
  const next = theme === 'dark' ? 'light' : 'dark';

  // The new theme spreads out in a circle from the button (View Transitions, where supported).
  const onClick = (e) => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!document.startViewTransition || reduce) { toggle(); return; }
    const r = e.currentTarget.getBoundingClientRect();
    const x = r.left + r.width / 2, y = r.top + r.height / 2;
    const end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const t = document.startViewTransition(() => flushSync(toggle));
    t.ready.then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${end}px at ${x}px ${y}px)`] },
        { duration: 620, easing: 'cubic-bezier(0.4, 0, 0.2, 1)', pseudoElement: '::view-transition-new(root)' },
      );
    }).catch(() => {});
  };

  return (
    <button type="button" className="theme-toggle" onClick={onClick} aria-label={`Switch to ${next} theme`} title={`Switch to ${next} theme`}>
      <SunMoon moon={theme === 'light'} />
    </button>
  );
}
