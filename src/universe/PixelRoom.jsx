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
  { key: 'gallery', label: 'Gallery', hint: 'My art', at: [62, 20], box: [20, 20, 86, 66], Body: Gallery },
  { key: 'faves', label: 'Things I’m into', hint: 'Faves', at: [147, 18], box: [120, 20, 54, 106], Body: Interests },
  { key: 'now', label: 'Now', hint: 'Now', at: [229, 61], box: [204, 62, 50, 34], Body: Now },
  { key: 'quests', label: 'Quest log', hint: 'Quest log', at: [268, 87], box: [255, 85, 26, 13], Body: Quests },
  { key: 'save', label: 'Save point', hint: 'Contact', at: [288, 84], box: [280, 83, 15, 15], Body: SavePoint },
  { key: 'bonus', label: 'Bonus', hint: 'Bonus!', at: [159, 16], box: [148, 16, 22, 20], Body: Bonus, locked: true },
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

// Palette: cool purple room, cyan monitor light from the desk, warm orange from the lamp on the right.
const C = {
  ceil: '#140C26', wall: '#2A1B47', stripe: '#2E1E4E', base: '#1A1030',
  floor: '#33241B', plank: '#2A1D16', wood: '#6B4A2E', woodHi: '#8A6342', woodLo: '#4E3420',
  ink: '#120A20', cyan: '#38E1FF', orange: '#FFB347', pink: '#FF5D8F', gold: '#FFD23F',
};

// A sagging wire with glowing bulbs.
function Lights() {
  const bulbs = ['#FFD23F', '#FF5D8F', '#7AE582', '#B996FF'];
  const sag = (x) => 9 + Math.round(2.5 * Math.abs(Math.sin((Math.PI * x) / 64)));
  return (
    <g>
      {Array.from({ length: 80 }, (_, i) => <R key={i} x={i * 4} y={sag(i * 4)} w={4} h={1} c="#0C0718" />)}
      {Array.from({ length: 18 }, (_, i) => {
        const x = 8 + i * 18, y = sag(x) + 1, c = bulbs[i % 4];
        return (
          <g key={i} className={`bulb bulb--${i % 4}`}>
            <circle cx={x + 1} cy={y + 2} r={7} fill={`url(#bulb-${i % 4})`} />
            <R x={x} y={y} w={2} h={1} c="#0C0718" /><R x={x} y={y + 1} w={2} h={3} c={c} /><R x={x} y={y + 1} w={1} h={1} c="#FFF6E0" opacity={0.8} />
          </g>
        );
      })}
    </g>
  );
}

function Fan() {
  return (
    <g>
      <R x={164} y={5} w={2} h={3} c="#0C0718" />
      <R x={160} y={8} w={10} h={3} c="#3B2F66" /><R x={161} y={8} w={8} h={1} c="#4F4384" />
      <R x={142} y={9} w={18} h={2} c="#2C2350" /><R x={170} y={9} w={18} h={2} c="#2C2350" />
      <R x={142} y={9} w={18} h={1} c="#3D3266" /><R x={170} y={9} w={18} h={1} c="#3D3266" />
      <R x={163} y={11} w={4} h={2} c="#FFF1C2" opacity={0.85} />
    </g>
  );
}

function Guitar() {
  return (
    <g>
      <R x={6} y={36} w={4} h={5} c={C.woodLo} /><R x={5} y={37} w={1} h={1} c="#C9C2D8" /><R x={10} y={37} w={1} h={1} c="#C9C2D8" />
      <R x={7} y={41} w={2} h={27} c={C.wood} /><R x={7} y={41} w={1} h={27} c={C.woodHi} />
      <R x={3} y={66} w={10} h={10} c="#B5713A" /><R x={2} y={75} w={12} h={15} c="#B5713A" /><R x={3} y={89} w={10} h={2} c="#B5713A" />
      <R x={3} y={66} w={10} h={1} c="#D08B4E" /><R x={2} y={75} w={1} h={14} c="#D08B4E" />
      <R x={6} y={78} w={4} h={4} c="#2A1A12" /><R x={5} y={85} w={6} h={1} c={C.woodLo} />
      <R x={7} y={41} w={1} h={44} c="#E9E2FF" opacity={0.35} />
    </g>
  );
}

// A sketch page pinned to the wall.
function Note({ x, y, w, h, tilt = 0 }) {
  return (
    <g transform={`rotate(${tilt} ${x + w / 2} ${y + h / 2})`}>
      <R x={x} y={y} w={w} h={h} c="#E8DCC0" /><R x={x} y={y + h - 1} w={w} h={1} c="#C9BB9C" />
      <R x={x + w / 2 - 1} y={y - 1} w={2} h={2} c={C.pink} />
      <R x={x + 2} y={y + 3} w={w - 5} h={1} c="#8C7E62" /><R x={x + 2} y={y + 6} w={w - 4} h={1} c="#8C7E62" />
      <R x={x + 3} y={y + 9} w={w - 7} h={2} c="#8C7E62" opacity={0.7} /><R x={x + 2} y={y + 13} w={w - 6} h={1} c="#8C7E62" />
    </g>
  );
}

function Art({ pieces, bonus }) {
  const spines = ['#F28C28', '#C9692A', '#1E1E2A', '#2B2B3A', '#E9E9F2', '#C9C9D6', '#3DB36B', '#2E8F55', '#FF5D8F', '#4F5BD6'];
  return (
    <>
      <defs>
        {/* The window hole: wall and light layers are cut away there, so the live universe shows. */}
        <mask id="room-window">
          <rect width={W} height={H} fill="#fff" />
          <rect x={204} y={18} width={84} height={42} fill="#000" />
        </mask>
        {['#FFD23F', '#FF5D8F', '#7AE582', '#B996FF'].map((c, i) => (
          <radialGradient key={c} id={`bulb-${i}`}><stop offset="0" stopColor={c} stopOpacity="0.55" /><stop offset="0.35" stopColor={c} stopOpacity="0.18" /><stop offset="1" stopColor={c} stopOpacity="0" /></radialGradient>
        ))}
        <radialGradient id="l-cyan"><stop offset="0" stopColor="#38E1FF" stopOpacity="0.42" /><stop offset="0.5" stopColor="#38E1FF" stopOpacity="0.12" /><stop offset="1" stopColor="#38E1FF" stopOpacity="0" /></radialGradient>
        <radialGradient id="l-orange"><stop offset="0" stopColor="#FFB347" stopOpacity="0.5" /><stop offset="0.5" stopColor="#FF8A3D" stopOpacity="0.14" /><stop offset="1" stopColor="#FF8A3D" stopOpacity="0" /></radialGradient>
        <radialGradient id="l-floor-cyan" cx="0.5" cy="0.2" r="0.6"><stop offset="0" stopColor="#38E1FF" stopOpacity="0.22" /><stop offset="1" stopColor="#38E1FF" stopOpacity="0" /></radialGradient>
        <radialGradient id="shadow"><stop offset="0" stopColor="#05030A" stopOpacity="0.55" /><stop offset="1" stopColor="#05030A" stopOpacity="0" /></radialGradient>
        <linearGradient id="ceil-shade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#05030A" stopOpacity="0.45" /><stop offset="1" stopColor="#05030A" stopOpacity="0" /></linearGradient>
        <radialGradient id="vignette" cx="0.55" cy="0.5" r="0.8"><stop offset="0.5" stopColor="#05030A" stopOpacity="0" /><stop offset="1" stopColor="#05030A" stopOpacity="0.7" /></radialGradient>
      </defs>

      {/* Room shell: ceiling, striped wall (window cut out), baseboard, wooden floor. */}
      <g mask="url(#room-window)">
        <R x={0} y={0} w={W} h={128} c={C.wall} />
        {Array.from({ length: 20 }, (_, i) => <R key={i} x={i * 16 + 8} y={0} w={8} h={124} c={C.stripe} />)}
        <rect x={0} y={5} width={W} height={34} fill="url(#ceil-shade)" />
      </g>
      <R x={0} y={0} w={W} h={5} c={C.ceil} /><R x={0} y={5} w={W} h={1} c="#0C0718" />
      <R x={64} y={0} w={22} h={4} c="#211638" />{[66, 70, 74, 78, 82].map((x) => <R key={x} x={x} y={1} w={2} h={2} c="#0C0718" />)}
      <R x={232} y={0} w={22} h={4} c="#211638" />{[234, 238, 242, 246, 250].map((x) => <R key={x} x={x} y={1} w={2} h={2} c="#0C0718" />)}
      <R x={0} y={124} w={W} h={4} c={C.base} />
      <R x={0} y={128} w={W} h={52} c={C.floor} />
      {Array.from({ length: 6 }, (_, i) => <R key={i} x={0} y={135 + i * 8} w={W} h={1} c={C.plank} />)}
      {Array.from({ length: 6 }, (_, row) => Array.from({ length: 5 }, (_, k) => (
        <R key={`${row}-${k}`} x={(row * 37 + k * 64) % W} y={128 + row * 8} w={1} h={7} c={C.plank} />
      )))}

      <Fan />
      <Lights />

      {/* Window: frame with a cyan rim of screen light, sill, curtains. */}
      <R x={188} y={12} w={116} h={2} c={C.gold} />
      <R x={200} y={14} w={92} h={4} c={C.ink} /><R x={200} y={60} w={92} h={4} c={C.ink} />
      <R x={200} y={14} w={4} h={50} c={C.ink} /><R x={288} y={14} w={4} h={50} c={C.ink} />
      <R x={245} y={18} w={2} h={42} c={C.ink} /><R x={204} y={38} w={84} h={2} c={C.ink} />
      <R x={204} y={59} w={84} h={1} c={C.cyan} opacity={0.55} /><R x={203} y={18} w={1} h={42} c={C.cyan} opacity={0.35} />
      <R x={196} y={64} w={100} h={3} c={C.wood} /><R x={196} y={64} w={100} h={1} c={C.woodHi} />
      <R x={190} y={13} w={10} h={56} c="#E0578A" /><R x={192} y={13} w={2} h={56} c="#B9406E" /><R x={196} y={13} w={1} h={56} c="#F47CA6" /><R x={198} y={13} w={1} h={56} c="#B9406E" />
      <R x={292} y={13} w={10} h={56} c="#E0578A" /><R x={294} y={13} w={2} h={56} c="#B9406E" /><R x={298} y={13} w={1} h={56} c="#F47CA6" /><R x={300} y={13} w={1} h={56} c="#B9406E" />

      {/* Left wall: guitar, paintings (Gallery), pinned sketches. */}
      <Guitar />
      <g data-obj="gallery">
        <Painting x={22} y={26} w={44} h={34} piece={inFrame(pieces, 1)} scene={['#FF8BD8', '#4F3BA3', '#FFD23F', '#2A1F5C']} />
        <Painting x={72} y={30} w={30} h={24} piece={inFrame(pieces, 2)} scene={['#7FB8FF', '#3EA24A', '#FFF6E0', '#2F6B3A']} />
        <Painting x={45} y={63} w={16} h={22} piece={inFrame(pieces, 3)} scene={['#FFD23F', '#FF5D8F', '#FFF6E0', '#B5653A']} />
      </g>
      <Note x={74} y={62} w={13} h={16} tilt={-3} />
      <Note x={92} y={66} w={14} h={17} tilt={4} />
      <Note x={106} y={30} w={11} h={14} tilt={-5} />

      {/* Bed. */}
      <rect x={6} y={118} width={112} height={18} fill="url(#shadow)" />
      <R x={10} y={90} w={6} h={40} c={C.wood} /><R x={10} y={88} w={6} h={2} c={C.woodHi} /><R x={10} y={90} w={1} h={40} c={C.woodHi} />
      <R x={16} y={104} w={94} h={14} c="#E9E4F5" /><R x={16} y={104} w={94} h={1} c="#FFFFFF" />
      <R x={18} y={98} w={22} h={8} c="#F4EFFF" /><R x={18} y={105} w={22} h={1} c="#C9C2D8" /><R x={19} y={98} w={20} h={1} c="#FFFFFF" />
      <R x={42} y={101} w={68} h={18} c="#5B3F86" /><R x={42} y={101} w={68} h={2} c="#7A5BB0" />
      {Array.from({ length: 9 }, (_, i) => <R key={i} x={46 + i * 7} y={106 + (i % 3) * 4} w={3} h={2} c="#7A5BB0" />)}
      <R x={42} y={101} w={8} h={18} c="#D9D2E8" /><R x={42} y={101} w={8} h={1} c="#FFFFFF" />
      <R x={16} y={118} w={94} h={6} c={C.wood} /><R x={16} y={118} w={94} h={1} c={C.woodHi} />
      <R x={18} y={124} w={3} h={5} c={C.woodLo} /><R x={104} y={124} w={3} h={5} c={C.woodLo} />

      {/* Cactus. */}
      <R x={111} y={115} w={10} h={9} c="#B5653A" /><R x={110} y={113} w={12} h={2} c="#C97848" />
      <R x={114} y={100} w={4} h={13} c="#3E9A4A" /><R x={115} y={100} w={1} h={13} c="#5CCF5A" />
      <R x={111} y={104} w={3} h={2} c="#3E9A4A" /><R x={111} y={101} w={2} h={4} c="#3E9A4A" />
      <R x={118} y={106} w={3} h={2} c="#3E9A4A" /><R x={119} y={103} w={2} h={4} c="#3E9A4A" />

      {/* Rug with a neon border. */}
      <R x={112} y={152} w={92} h={20} c="#1E1238" /><R x={108} y={155} w={100} h={14} c="#1E1238" />
      <R x={114} y={154} w={88} h={1} c="#FF4FD8" /><R x={114} y={169} w={88} h={1} c="#FF4FD8" />
      <R x={110} y={157} w={1} h={10} c="#FF4FD8" /><R x={205} y={157} w={1} h={10} c="#FF4FD8" />
      <R x={117} y={156} w={82} h={1} c={C.cyan} opacity={0.75} /><R x={117} y={167} w={82} h={1} c={C.cyan} opacity={0.75} />
      <R x={118} y={159} w={6} h={1} c={C.cyan} opacity={0.5} /><R x={124} y={159} w={1} h={4} c={C.cyan} opacity={0.5} />
      <R x={192} y={164} w={6} h={1} c={C.cyan} opacity={0.5} /><R x={191} y={161} w={1} h={4} c={C.cyan} opacity={0.5} />

      {/* Bookcase (Faves): hanging plant, game cases, CDs, manga, a console and speaker. */}
      <g data-obj="faves">
        <rect x={116} y={120} width={62} height={10} fill="url(#shadow)" />
        <R x={125} y={37} w={44} h={84} c="#20142F" />
        <R x={122} y={34} w={3} h={90} c={C.wood} /><R x={169} y={34} w={3} h={90} c={C.wood} /><R x={122} y={34} w={50} h={3} c={C.woodHi} />
        <R x={122} y={34} w={1} h={90} c={C.woodHi} />
        {[62, 90, 121].map((y) => <g key={y}><R x={125} y={y} w={44} h={3} c={C.wood} /><R x={125} y={y} w={44} h={1} c={C.woodHi} /></g>)}
        <R x={127} y={44} w={6} h={18} c="#C9384C" /><R x={128} y={46} w={4} h={2} c="#FFF6E0" /><R x={127} y={44} w={1} h={18} c="#E0566A" />
        <R x={134} y={44} w={6} h={18} c="#3F6B3A" /><R x={135} y={46} w={4} h={2} c="#FFF6E0" /><R x={134} y={44} w={1} h={18} c="#5A8A54" />
        <R x={143} y={50} w={11} h={12} c="#B996FF" /><R x={147} y={55} w={2} h={2} c="#20142F" />
        <R x={156} y={50} w={11} h={12} c={C.gold} /><R x={160} y={55} w={2} h={2} c="#20142F" />
        {spines.map((c, i) => <R key={i} x={127 + i * 4} y={69 + (i % 3)} w={3} h={21 - (i % 3)} c={c} />)}
        <R x={128} y={104} w={12} h={17} c={C.ink} /><R x={131} y={108} w={6} h={6} c="#3B2F66" /><R x={133} y={110} w={2} h={2} c="#B996FF" />
        <R x={144} y={115} w={18} h={6} c="#1E1E2A" /><R x={144} y={115} w={18} h={1} c="#3A3A4E" /><R x={158} y={117} w={2} h={1} c="#7AE582" className="notif" />
        {/* Hanging plant on top. */}
        <R x={126} y={27} w={12} h={7} c="#B5653A" /><R x={125} y={26} w={14} h={2} c="#C97848" />
        {[[127, 22], [131, 20], [135, 23], [129, 24], [133, 25]].map(([x, y], i) => <R key={i} x={x} y={y} w={3} h={4} c={i % 2 ? '#5CCF5A' : '#3E9A4A'} />)}
        {[[125, 34], [124, 40], [123, 46], [124, 52], [125, 58]].map(([x, y], i) => <R key={i} x={x} y={y} w={2} h={4} c={i % 2 ? '#5CCF5A' : '#3E9A4A'} />)}
      </g>

      {/* Bonus trophy on top of the bookcase, only once every coin is found. */}
      {bonus && (
        <g data-obj="bonus">
          <R x={153} y={20} w={12} h={4} c={C.gold} /><R x={151} y={20} w={2} h={5} c="#E0A800" /><R x={165} y={20} w={2} h={5} c="#E0A800" />
          <R x={155} y={24} w={8} h={4} c={C.gold} /><R x={158} y={28} w={2} h={3} c="#E0A800" /><R x={155} y={31} w={8} h={3} c="#7A4A00" />
          <R x={156} y={21} w={1} h={5} c="#FFF6E0" />
          <circle cx={159} cy={26} r={9} fill={C.gold} opacity={0.15} className="glow" />
        </g>
      )}

      {/* Desk: drawer, pencil cup, mug, lamp. */}
      <rect x={190} y={122} width={122} height={14} fill="url(#shadow)" />
      <R x={196} y={96} w={110} h={4} c={C.wood} /><R x={196} y={96} w={110} h={1} c={C.woodHi} />
      <R x={198} y={100} w={3} h={24} c={C.woodLo} /><R x={302} y={100} w={3} h={24} c={C.woodLo} />
      <R x={272} y={100} w={30} h={10} c="#5A3C25" /><R x={272} y={100} w={30} h={1} c="#6E4C31" /><R x={285} y={104} w={4} h={1} c={C.gold} />
      <R x={198} y={89} w={5} h={7} c="#2E5A8A" /><R x={198} y={86} w={1} h={3} c={C.gold} /><R x={200} y={85} w={1} h={4} c={C.pink} /><R x={202} y={87} w={1} h={2} c="#7AE582" />
      <R x={252} y={90} w={5} h={6} c="#E9E4F5" /><R x={257} y={92} w={2} h={2} c="#E9E4F5" />
      <R x={296} y={93} w={8} h={3} c={C.ink} /><R x={299} y={80} w={2} h={13} c={C.ink} />
      <R x={295} y={74} w={11} h={6} c={C.orange} /><R x={295} y={74} w={11} h={1} c="#FFD9A0" /><R x={297} y={80} w={7} h={1} c="#FFF1C2" />

      {/* Monitor (Now). */}
      <g data-obj="now">
        <R x={206} y={64} w={46} h={30} c={C.ink} />
        <R x={208} y={66} w={42} h={25} c="#062633" className="screen" />
        <R x={211} y={69} w={14} h={2} c="#7AE582" /><R x={211} y={73} w={24} h={1} c={C.cyan} /><R x={214} y={76} w={20} h={1} c={C.cyan} opacity={0.8} />
        <R x={214} y={79} w={16} h={1} c={C.cyan} opacity={0.8} /><R x={211} y={82} w={22} h={1} c={C.cyan} opacity={0.6} /><R x={211} y={86} w={8} h={1} c="#7AE582" />
        <R x={208} y={66} w={42} h={1} c="#5FF0FF" opacity={0.5} />
        <R x={226} y={94} w={6} h={2} c={C.ink} /><R x={221} y={95} w={16} h={1} c={C.ink} />
      </g>

      {/* Notebook (Quest log). */}
      <g data-obj="quests">
        <R x={258} y={91} w={20} h={5} c="#F4EFFF" /><R x={267} y={91} w={2} h={5} c="#B996FF" />
        <R x={260} y={92} w={5} h={1} c="#A99BC4" /><R x={270} y={92} w={6} h={1} c="#A99BC4" /><R x={260} y={94} w={4} h={1} c="#A99BC4" />
        <R x={264} y={89} w={10} h={1} c={C.gold} />
      </g>

      {/* Phone (Save point), with a blinking notification. */}
      <g data-obj="save">
        <R x={283} y={87} w={8} h={9} c={C.ink} /><R x={284} y={88} w={6} h={7} c="#4F5BD6" />
        <R x={289} y={86} w={3} h={3} c={C.pink} className="notif" />
      </g>

      {/* Pixel John at the desk in a hoodie and headphones, rim-lit by the screen. Drawn before the chair. */}
      <g data-obj="john">
        {/* Hoodie, with the hood folded on the upper back. */}
        <R x={217} y={98} w={27} h={10} c="#B83A68" /><R x={217} y={98} w={27} h={1} c="#E05A8C" />
        <R x={223} y={96} w={15} h={5} c="#9A2F57" /><R x={224} y={100} w={13} h={1} c="#7E2547" />
        <R x={217} y={98} w={1} h={10} c={C.cyan} opacity={0.5} /><R x={243} y={98} w={1} h={10} c={C.cyan} opacity={0.5} />
        {/* Neck. */}
        <R x={228} y={95} w={5} h={2} c="#C98E66" />
        {/* Head (back view): rounded hair, cyan rim light from the screen. */}
        <R x={226} y={84} w={9} h={1} c="#3A2418" /><R x={225} y={85} w={11} h={1} c="#3A2418" />
        <R x={224} y={86} w={13} h={9} c="#3A2418" /><R x={225} y={95} w={11} h={1} c="#3A2418" />
        <R x={227} y={88} w={2} h={1} c="#4E3222" /><R x={231} y={90} w={3} h={1} c="#4E3222" /><R x={228} y={92} w={2} h={1} c="#4E3222" />
        <R x={226} y={84} w={9} h={1} c={C.cyan} opacity={0.85} /><R x={225} y={85} w={1} h={1} c={C.cyan} opacity={0.7} /><R x={235} y={85} w={1} h={1} c={C.cyan} opacity={0.7} />
        {/* Headphones: band over the top, cups over the ears. */}
        <R x={225} y={83} w={11} h={1} c="#1E1E2A" /><R x={223} y={84} w={2} h={4} c="#1E1E2A" /><R x={236} y={84} w={2} h={4} c="#1E1E2A" />
        <R x={221} y={87} w={4} h={7} c="#1E1E2A" /><R x={236} y={87} w={4} h={7} c="#1E1E2A" />
        <R x={221} y={87} w={1} h={7} c={C.cyan} opacity={0.8} /><R x={239} y={87} w={1} h={7} c={C.cyan} opacity={0.8} />
        <R x={225} y={83} w={11} h={1} c={C.cyan} opacity={0.35} />
      </g>
      <R x={216} y={104} w={29} h={17} c="#3F4BC4" /><R x={218} y={106} w={25} h={13} c="#3340AA" /><R x={216} y={104} w={29} h={1} c={C.cyan} opacity={0.6} />
      <R x={228} y={120} w={5} h={8} c={C.ink} /><R x={220} y={128} w={21} h={2} c={C.ink} />
      <R x={219} y={130} w={3} h={2} c="#1E1E2A" /><R x={239} y={130} w={3} h={2} c="#1E1E2A" />

      {/* Lighting: cyan screen glow and warm lamp glow, kept off the window so the universe stays clear. */}
      <g mask="url(#room-window)" pointerEvents="none">
        <circle cx={229} cy={80} r={64} fill="url(#l-cyan)" className="glow glow--screen" />
        <ellipse cx={240} cy={150} rx={70} ry={30} fill="url(#l-floor-cyan)" className="glow glow--screen" />
        <circle cx={300} cy={80} r={52} fill="url(#l-orange)" className="glow" />
        <ellipse cx={295} cy={140} rx={30} ry={14} fill="url(#l-orange)" opacity={0.6} />
        <ellipse cx={232} cy={138} rx={22} ry={5} fill="url(#shadow)" />
      </g>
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
