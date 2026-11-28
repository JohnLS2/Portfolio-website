import { useEffect, useRef, useState } from 'react';
import { creative } from '../data/content';
import Coin from '../components/Coin';
import { COIN_TOTAL, useCoins } from '../lib/coins';
import { sfx } from '../lib/sfx';
import { Bonus, CoinHud, Gallery, Interests, Now, Quests, SavePoint, Typed } from './RetroStages';
import { IDS, W, H, buildLights, buildScene, framePixels, renderFrame } from './roomScene';

// The creative world: John's room at night, as lit pixel art (see roomScene.js) on a 320×180 grid.
// The window is a real hole, so the live 3D universe shows through it. Click objects to open them.


// What each clickable object opens, and where its name tag sits (in grid units).
const OBJECTS = [
// box: the clickable area [x, y, width, height].
  { key: 'gallery', label: 'Gallery', hint: 'My art', at: [62, 20], box: [20, 20, 86, 66], Body: Gallery },
  { key: 'faves', label: 'Things I’m into', hint: 'Faves', at: [147, 18], box: [120, 20, 54, 106], Body: Interests },
  { key: 'now', label: 'Now', hint: 'Now', at: [229, 61], box: [204, 62, 50, 34], Body: Now },
  { key: 'quests', label: 'Quest log', hint: 'Quest log', at: [264, 101], below: true, box: [255, 85, 26, 13], Body: Quests },
  { key: 'save', label: 'Save point', hint: 'Contact', at: [288, 84], box: [280, 83, 15, 15], Body: SavePoint },
  { key: 'bonus', label: 'Bonus', hint: 'Bonus!', at: [170, 26], side: true, box: [148, 16, 22, 20], Body: Bonus, locked: true }, // tag right of the trophy, clear of Faves
];

const inFrame = (pieces, n) => pieces.find((p) => p.frame === n) || pieces.filter((p) => !p.frame)[n - 1];
const FRAME_INNER = { 1: [40, 30], 2: [26, 20], 3: [12, 18] }; // painting sizes inside each wall frame, in room pixels

// Draws the lit room into a small canvas (scaled up crisp by CSS) and re-lights it ~10 times a second.
function RoomCanvas({ bonus, hover }) {
  const ref = useRef(null);
  const hoverRef = useRef(0);
  const redraw = useRef(() => {});
  useEffect(() => { hoverRef.current = IDS[hover] || 0; redraw.current(); }, [hover]);

  useEffect(() => {
    const canvas = ref.current, ctx = canvas.getContext('2d');
    const img = ctx.createImageData(W, H);
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let lights = buildLights(buildScene({ bonus })), raf = 0, last = 0, alive = true;
    const draw = (t) => { renderFrame(lights, img, t, hoverRef.current, still); ctx.putImageData(img, 0, 0); };
    redraw.current = () => draw(performance.now() / 1000);
    draw(0);
    // Hang John's real pieces in the frames once their images load.
    Promise.all([1, 2, 3].map((n) => {
      const piece = inFrame(creative.gallery, n);
      return piece ? framePixels(piece.thumb || piece.image, ...FRAME_INNER[n]) : null;
    })).then(([a1, a2, a3]) => {
      if (!alive) return;
      lights = buildLights(buildScene({ bonus, art: { 1: a1, 2: a2, 3: a3 } }));
      redraw.current();
    });
    const loop = (now) => {
      raf = requestAnimationFrame(loop);
      if (now - last < 100 || document.hidden) return; // ~10 fps suits pixel art and saves battery
      last = now; draw(now / 1000);
    };
    if (!still) raf = requestAnimationFrame(loop);
    return () => { alive = false; cancelAnimationFrame(raf); redraw.current = () => {}; };
  }, [bonus]);

  return <canvas ref={ref} className="room__art" width={W} height={H} aria-hidden="true" />;
}

export default function PixelRoom() {
  const found = useCoins();
  const bonus = found.size === COIN_TOTAL;
  const [open, setOpen] = useState(null);
  const [hover, setHover] = useState(null);
  const [greet, setGreet] = useState(true);
  const lastFocus = useRef(null), closeRef = useRef(null), scroller = useRef(null);
  const objects = OBJECTS.filter((o) => !o.locked || bonus);
  const active = objects.find((o) => o.key === open);

  // Phones: the room is wider than the screen, so start looking at the middle.
  useEffect(() => {
    const el = scroller.current;
    if (el && window.matchMedia('(max-aspect-ratio: 1/1)').matches) el.scrollLeft = (el.scrollWidth - el.clientWidth) * 0.62;
  }, []);
  useEffect(() => { const id = setTimeout(() => setGreet(false), 6500); return () => clearTimeout(id); }, []);
  useEffect(() => { if (active) closeRef.current?.focus(); }, [active]);

  const show = (key) => {
    lastFocus.current = document.activeElement;
    setOpen(key); setGreet(false);
    if (key === 'save' || key === 'bonus') sfx.fanfare(); else sfx.select();
  };
  const close = () => { setOpen(null); lastFocus.current?.focus?.(); };

  // Esc closes an open dialog first (before the universe's own Esc takes you back to space).
  useEffect(() => {
    if (!active) return undefined;
    const onKey = (e) => {
      if (e.key !== 'Escape' || document.querySelector('.lightbox')) return;
      e.stopImmediatePropagation(); close();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  });

  const pct = ([x, y]) => ({ left: `${(x / W) * 100}%`, top: `${(y / H) * 100}%` });

  return (
    <div className="room retro" data-hover={hover || undefined}>
      <div className="room__scroll" ref={scroller}>
        <div className="room__stage">
          <RoomCanvas bonus={bonus} hover={hover} />
          {/* Wide screens: the wall and floor carry on past both edges of the room. */}
          <span className="room__side room__side--left" aria-hidden="true" />
          <span className="room__side room__side--right" aria-hidden="true" />

          {/* Invisible buttons over each object: keyboard and screen readers use these. */}
          {objects.map((o) => (
            <button
              key={o.key}
              type="button"
              className="room__hit"
              style={{ left: `${(o.box[0] / W) * 100}%`, top: `${(o.box[1] / H) * 100}%`, width: `${(o.box[2] / W) * 100}%`, height: `${(o.box[3] / H) * 100}%` }}
              aria-label={`${o.label}. Open`}
              onClick={() => show(o.key)}
              onMouseEnter={() => { setHover(o.key); sfx.blip(); }}
              onMouseLeave={() => setHover(null)}
              onFocus={() => setHover(o.key)}
              onBlur={() => setHover(null)}
            />
          ))}

          {objects.map((o) => (
            <span key={o.key} className="room__tag" data-active={hover === o.key || undefined} data-below={o.below || undefined} data-side={o.side || undefined} style={pct(o.at)} aria-hidden="true">{o.hint}</span>
          ))}
          {greet && !active && (
            <p className="room__bubble" style={pct([214, 98])}>
              <Typed text={creative.intro} />
            </p>
          )}
          <Coin id="fun" className="room__coin" />
        </div>
      </div>

      <div className="room__hud"><CoinHud /></div>
      <nav className="room__quick" aria-label="Room objects">
        {objects.map((o) => <button key={o.key} type="button" onClick={() => show(o.key)}>{o.hint}</button>)}
      </nav>

      {active && (
        <div className="room__veil" onClick={close}>
          <section className="room__dialog" role="dialog" aria-modal="true" aria-labelledby="s-title" onClick={(e) => e.stopPropagation()}>
            <button ref={closeRef} type="button" className="room__close" onClick={close} aria-label="Close">✕</button>
            <div className="room__dialog-body"><active.Body /></div>
          </section>
        </div>
      )}
    </div>
  );
}
