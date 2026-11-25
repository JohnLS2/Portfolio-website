import { useTheme } from '../hooks/useTheme';

// 8x8 pixel icons drawn as SVG squares — a small hint of the creative side.
const SUN = ['...##...', '.#....#.', '..####..', '#.####.#', '#.####.#', '..####..', '.#....#.', '...##...'];
const MOON = ['..####..', '.###....', '###.....', '###.....', '###.....', '###.....', '.###....', '..####..'];

function Pixels({ rows }) {
  return (
    <svg viewBox="0 0 8 8" width="18" height="18" aria-hidden="true" shapeRendering="crispEdges">
      {rows.flatMap((r, y) => [...r].map((c, x) => (c === '#' ? <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill="currentColor" /> : null)))}
    </svg>
  );
}

export default function ThemeToggle() {
  const [theme, toggle] = useTheme();
  const next = theme === 'dark' ? 'light' : 'dark';
  return (
    <button type="button" className="theme-toggle" onClick={toggle} aria-label={`Switch to ${next} theme`} title={`Switch to ${next} theme`}>
      <Pixels rows={theme === 'dark' ? SUN : MOON} />
    </button>
  );
}
