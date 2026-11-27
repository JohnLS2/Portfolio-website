import { useEffect, useRef, useState } from 'react';
import { creative } from '../data/content';
import Coin from '../components/Coin';
import { COIN_TOTAL, useCoins } from '../lib/coins';
import { sfx } from '../lib/sfx';
import { Bonus, CoinHud, Gallery, Interests, Now, Quests, SavePoint, Typed } from './RetroStages';

// The creative world: John's room at night, drawn as pixel art on a 320×180 grid (no image files).
// The window is a real hole, so the live 3D universe shows through it. Click objects to open them.

const W = 320, H = 180;
const R = ({ x, y, w, h, c, ...rest }) => <rect x={x} y={y} width={w} height={h} fill={c} {...rest} />;

// What each clickable object opens, and where its name tag sits (in grid units).
const OBJECTS = [
// box: the clickable area [x, y, width, height].
  { key: 'gallery', label: 'Gallery', hint: 'My art', at: [62, 22], box: [20, 20, 86, 66], Body: Gallery },
  { key: 'faves', label: 'Things I’m into', hint: 'Faves', at: [147, 30], box: [120, 32, 54, 94], Body: Interests },
  { key: 'now', label: 'Now', hint: 'Now', at: [228, 63], box: [206, 64, 44, 33], Body: Now },
  { key: 'quests', label: 'Quest log', hint: 'Quest log', at: [266, 87], box: [253, 85, 26, 13], Body: Quests },
  { key: 'save', label: 'Save point', hint: 'Contact', at: [287, 84], box: [279, 83, 15, 15], Body: SavePoint },
  { key: 'bonus', label: 'Bonus', hint: 'Bonus!', at: [156, 92], box: [148, 94, 22, 28], Body: Bonus, locked: true },
];

// A framed painting. Shows John's real pieces when he adds them; otherwise a little pixel landscape.
function Painting({ x, y, w, h, piece, scene }) {
  return (
    <g>
      <R x={x + w / 2 - 0.5} y={y - 5} w={1} h={5} c="#120A20" />
      <R x={x} y={y} w={w} h={h} c="#E0A800" />
      <R x={x + 1} y={y + 1} w={w - 2} h={h - 2} c="#7A4A00" />
      {piece ? (
        <image href={piece.image} x={x + 2} y={y + 2} width={w - 4} height={h - 4} preserveAspectRatio="xMidYMid slice" />
      ) : (
        <g>
          <R x={x + 2} y={y + 2} w={w - 4} h={h - 4} c={scene[0]} />
          <R x={x + 2} y={y + 2 + (h - 4) * 0.55} w={w - 4} h={(h - 4) * 0.45} c={scene[1]} />
          <R x={x + w * 0.62} y={y + h * 0.22} w={Math.max(3, w * 0.12)} h={Math.max(3, w * 0.12)} c={scene[2]} />
          <R x={x + 2} y={y + 2 + (h - 4) * 0.72} w={(w - 4) * 0.6} h={(h - 4) * 0.28} c={scene[3]} />
        </g>
      )}
    </g>
  );
}

// The piece John chose for a wall frame (its frame number), or the next unplaced one.
const inFrame = (pieces, n) => pieces.find((p) => p.frame === n) || pieces.filter((p) => !p.frame)[n - 1];

function Art({ pieces, bonus }) {
  const spines = ['#F28C28', '#F28C28', '#1E1E2A', '#1E1E2A', '#E9E9F2', '#E9E9F2', '#3DB36B', '#3DB36B', '#FF5D8F', '#4F5BD6'];
  const bulbs = ['#FFD23F', '#FF5D8F', '#7AE582', '#B996FF'];
  return (
    <>
      <defs>
        {/* The window hole: everything drawn with this mask is cut away there. */}
        <mask id="room-window">
          <rect width={W} height={H} fill="#fff" />
          <rect x={204} y={18} width={84} height={42} fill="#000" />
        </mask>
        <radialGradient id="glow-screen"><stop offset="0" stopColor="#5FB3FF" stopOpacity="0.55" /><stop offset="1" stopColor="#5FB3FF" stopOpacity="0" /></radialGradient>
        <radialGradient id="glow-lamp"><stop offset="0" stopColor="#FFD23F" stopOpacity="0.5" /><stop offset="1" stopColor="#FFD23F" stopOpacity="0" /></radialGradient>
        <radialGradient id="vignette" cx="0.5" cy="0.55" r="0.75"><stop offset="0.55" stopColor="#05030A" stopOpacity="0" /><stop offset="1" stopColor="#05030A" stopOpacity="0.65" /></radialGradient>
      </defs>

      {/* Wall with the window cut out, wallpaper stripes, baseboard, wooden floor. */}
      <g mask="url(#room-window)">
        <R x={0} y={0} w={W} h={128} c="#2A1B47" />
        {Array.from({ length: 20 }, (_, i) => <R key={i} x={i * 16 + 8} y={0} w={8} h={124} c="#2E1E4E" />)}
      </g>
      <R x={204} y={18} w={84} h={42} c="#7FB8FF" opacity={0.06} />
      <R x={0} y={124} w={W} h={4} c="#1A1030" />
      <R x={0} y={128} w={W} h={52} c="#3A2A1F" />
      {Array.from({ length: 6 }, (_, i) => <R key={i} x={0} y={135 + i * 8} w={W} h={1} c="#2E2118" />)}
      {Array.from({ length: 24 }, (_, i) => <R key={i} x={(i * 47) % W} y={128 + (i % 6) * 8} w={1} h={7} c="#2E2118" />)}

      {/* String lights along the ceiling. */}
      <R x={0} y={7} w={W} h={1} c="#120A20" />
      {Array.from({ length: 20 }, (_, i) => <R key={i} className={`bulb bulb--${i % 4}`} x={i * 16 + 6} y={8} w={2} h={3} c={bulbs[i % 4]} />)}

      {/* Window: frame, mullions, sill, curtains. */}
      <R x={188} y={9} w={116} h={2} c="#E0A800" />
      <R x={200} y={14} w={92} h={4} c="#120A20" /><R x={200} y={60} w={92} h={4} c="#120A20" />
      <R x={200} y={14} w={4} h={50} c="#120A20" /><R x={288} y={14} w={4} h={50} c="#120A20" />
      <R x={245} y={18} w={2} h={42} c="#120A20" /><R x={204} y={38} w={84} h={2} c="#120A20" />
      <R x={196} y={64} w={100} h={3} c="#6B4A2E" />
      <R x={190} y={11} w={10} h={58} c="#FF5D8F" /><R x={193} y={11} w={2} h={58} c="#D9467A" /><R x={197} y={11} w={1} h={58} c="#D9467A" />
      <R x={292} y={11} w={10} h={58} c="#FF5D8F" /><R x={295} y={11} w={2} h={58} c="#D9467A" /><R x={299} y={11} w={1} h={58} c="#D9467A" />

      {/* Bed. */}
      <R x={10} y={90} w={6} h={40} c="#6B4A2E" /><R x={10} y={88} w={6} h={2} c="#7E5A3A" />
      <R x={16} y={104} w={94} h={14} c="#F4EFFF" />
      <R x={18} y={98} w={20} h={8} c="#FFF6E0" /><R x={18} y={105} w={20} h={1} c="#D9D0BE" />
      <R x={40} y={101} w={70} h={18} c="#5B3F86" />
      {Array.from({ length: 6 }, (_, i) => <R key={i} x={44 + i * 11} y={105 + (i % 2) * 6} w={4} h={2} c="#7A5BB0" />)}
      <R x={16} y={118} w={94} h={6} c="#6B4A2E" /><R x={18} y={124} w={3} h={5} c="#4E3420" /><R x={104} y={124} w={3} h={5} c="#4E3420" />

      {/* Potted plant between the bed and the bookcase. */}
      <R x={112} y={114} w={9} h={10} c="#B5653A" /><R x={111} y={113} w={11} h={2} c="#C97848" />
      <R x={114} y={104} w={2} h={10} c="#3EA24A" /><R x={117} y={100} w={2} h={14} c="#5CCF5A" /><R x={110} y={106} w={4} h={2} c="#5CCF5A" /><R x={119} y={103} w={4} h={2} c="#3EA24A" />

      {/* Rug. */}
      <R x={112} y={150} w={88} h={22} c="#5B3F86" /><R x={106} y={154} w={100} h={14} c="#5B3F86" />
      <R x={116} y={153} w={80} h={1} c="#FF5D8F" /><R x={116} y={168} w={80} h={1} c="#FF5D8F" />
      <R x={110} y={157} w={1} h={8} c="#FF5D8F" /><R x={201} y={157} w={1} h={8} c="#FF5D8F" />

      {/* Paintings (Gallery). */}
      <g data-obj="gallery">
        <Painting x={22} y={26} w={44} h={34} piece={inFrame(pieces, 1)} scene={['#FF8BD8', '#4F3BA3', '#FFD23F', '#2A1F5C']} />
        <Painting x={72} y={30} w={30} h={24} piece={inFrame(pieces, 2)} scene={['#7FB8FF', '#3EA24A', '#FFF6E0', '#2F6B3A']} />
        <Painting x={45} y={63} w={16} h={22} piece={inFrame(pieces, 3)} scene={['#FFD23F', '#FF5D8F', '#FFF6E0', '#B5653A']} />
        <R x={20} y={20} w={86} h={62} c="transparent" />
      </g>

      {/* Bookcase (Faves): game cases, CDs, manga, a speaker. */}
      <g data-obj="faves">
        <R x={125} y={37} w={44} h={84} c="#22163A" />
        <R x={122} y={34} w={3} h={90} c="#6B4A2E" /><R x={169} y={34} w={3} h={90} c="#6B4A2E" /><R x={122} y={34} w={50} h={3} c="#7E5A3A" />
        {[62, 90, 121].map((y) => <R key={y} x={125} y={y} w={44} h={3} c="#6B4A2E" />)}
        <R x={127} y={44} w={6} h={18} c="#D33C4E" /><R x={128} y={46} w={4} h={2} c="#FFF6E0" />
        <R x={134} y={44} w={6} h={18} c="#3F6B3A" /><R x={135} y={46} w={4} h={2} c="#FFF6E0" />
        <R x={143} y={50} w={12} h={12} c="#B996FF" /><R x={148} y={55} w={2} h={2} c="#22163A" />
        <R x={156} y={50} w={11} h={12} c="#FFD23F" /><R x={160} y={55} w={2} h={2} c="#22163A" />
        {spines.map((c, i) => <R key={i} x={127 + i * 4} y={69 + (i % 3)} w={3} h={21 - (i % 3)} c={c} />)}
        <R x={128} y={104} w={12} h={17} c="#120A20" /><R x={131} y={108} w={6} h={6} c="#3B2F66" /><R x={133} y={110} w={2} h={2} c="#B996FF" />
        <R x={143} y={116} w={10} h={5} c="#1E1E2A" /><R x={144} y={110} w={2} h={6} c="#1E1E2A" /><R x={150} y={110} w={2} h={6} c="#1E1E2A" /><R x={144} y={109} w={8} h={2} c="#1E1E2A" />
        <R x={120} y={32} w={54} h={94} c="transparent" />
      </g>

      {/* Bonus trophy, only once every coin is found. */}
      {bonus && (
        <g data-obj="bonus">
          <R x={152} y={100} w={14} h={4} c="#FFD23F" /><R x={150} y={98} w={2} h={6} c="#E0A800" /><R x={166} y={98} w={2} h={6} c="#E0A800" />
          <R x={154} y={104} w={10} h={6} c="#FFD23F" /><R x={157} y={110} w={4} h={6} c="#E0A800" /><R x={154} y={116} w={10} h={5} c="#7A4A00" />
          <R x={155} y={101} w={2} h={5} c="#FFF6E0" />
          <R x={148} y={94} w={22} h={28} c="transparent" />
        </g>
      )}

      {/* Desk, lamp, mug. */}
      <R x={196} y={96} w={110} h={4} c="#6B4A2E" /><R x={198} y={100} w={3} h={24} c="#4E3420" /><R x={302} y={100} w={3} h={24} c="#4E3420" />
      <R x={272} y={100} w={30} h={10} c="#5A3C25" /><R x={285} y={104} w={4} h={1} c="#E0A800" />
      <R x={296} y={93} w={8} h={3} c="#120A20" /><R x={299} y={79} w={2} h={14} c="#120A20" /><R x={295} y={74} w={11} h={5} c="#FFD23F" />
      <R x={250} y={90} w={5} h={6} c="#FF5D8F" /><R x={255} y={92} w={2} h={2} c="#FF5D8F" />
      <circle cx={300} cy={84} r={22} fill="url(#glow-lamp)" className="glow" />

      {/* Monitor (Now). */}
      <g data-obj="now">
        <circle cx={228} cy={78} r={26} fill="url(#glow-screen)" className="glow glow--screen" />
        <R x={208} y={66} w={40} h={28} c="#120A20" />
        <R x={210} y={68} w={36} h={22} c="#0E2A3F" className="screen" />
        <R x={213} y={71} w={14} h={2} c="#7AE582" /><R x={213} y={75} w={22} h={1} c="#5FB3FF" /><R x={213} y={78} w={18} h={1} c="#5FB3FF" />
        <R x={226} y={81} w={2} h={5} c="#FFF6E0" /><R x={228} y={82} w={1} h={3} c="#FFF6E0" /><R x={229} y={83} w={1} h={1} c="#FFF6E0" />
        <R x={213} y={87} w={30} h={1} c="#3B2F66" /><R x={213} y={87} w={12} h={1} c="#FF5D8F" className="progress" />
        <R x={225} y={94} w={6} h={2} c="#120A20" /><R x={220} y={95} w={16} h={1} c="#120A20" />
        <R x={206} y={64} w={44} h={33} c="transparent" />
      </g>

      {/* Notebook (Quest log). */}
      <g data-obj="quests">
        <R x={256} y={91} w={20} h={5} c="#F4EFFF" /><R x={265} y={91} w={2} h={5} c="#B996FF" />
        <R x={258} y={92} w={5} h={1} c="#A99BC4" /><R x={268} y={92} w={6} h={1} c="#A99BC4" /><R x={258} y={94} w={4} h={1} c="#A99BC4" />
        <R x={262} y={89} w={10} h={1} c="#FFD23F" />
        <R x={254} y={86} w={24} h={11} c="transparent" />
      </g>

      {/* Phone (Save point), with a blinking notification. */}
      <g data-obj="save">
        <R x={282} y={87} w={8} h={9} c="#120A20" /><R x={283} y={88} w={6} h={7} c="#4F5BD6" />
        <R x={288} y={86} w={3} h={3} c="#FF5D8F" className="notif" />
        <R x={280} y={84} w={13} h={13} c="transparent" />
      </g>

      {/* Pixel John at the desk, back to us, headphones on. Drawn before the chair so the chair hides his back. */}
      <g data-obj="john">
        <R x={224} y={85} w={13} h={12} c="#2A1A12" /><R x={225} y={84} w={11} h={1} c="#3A2418" />
        <R x={222} y={89} w={2} h={4} c="#FFCF9E" /><R x={237} y={89} w={2} h={4} c="#FFCF9E" />
        <R x={223} y={82} w={15} h={2} c="#120A20" /><R x={221} y={84} w={2} h={7} c="#120A20" /><R x={238} y={84} w={2} h={7} c="#120A20" />
        <R x={219} y={97} w={23} h={10} c="#FF5D8F" /><R x={228} y={97} w={5} h={2} c="#FFCF9E" />
      </g>
      <R x={216} y={100} w={29} h={20} c="#4F5BD6" /><R x={218} y={102} w={25} h={16} c="#3B47B8" />
      <R x={228} y={120} w={5} h={8} c="#120A20" /><R x={220} y={128} w={21} h={2} c="#120A20" />
      <R x={219} y={130} w={3} h={2} c="#1E1E2A" /><R x={239} y={130} w={3} h={2} c="#1E1E2A" />

      {/* Night lighting over everything. */}
      <rect width={W} height={H} fill="url(#vignette)" pointerEvents="none" />
    </>
  );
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

  const hovered = objects.find((o) => o.key === hover);
  const pct = ([x, y]) => ({ left: `${(x / W) * 100}%`, top: `${(y / H) * 100}%` });

  return (
    <div className="room retro" data-hover={hover || undefined}>
      <div className="room__scroll" ref={scroller}>
        <div className="room__stage">
          <svg className="room__art" viewBox={`0 0 ${W} ${H}`} shapeRendering="crispEdges" aria-hidden="true">
            <Art pieces={creative.gallery} bonus={bonus} />
          </svg>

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

          {hovered && <span className="room__tag" style={pct(hovered.at)} aria-hidden="true">▶ {hovered.hint}</span>}
          {greet && !active && (
            <p className="room__bubble" style={pct([230, 80])}>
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
