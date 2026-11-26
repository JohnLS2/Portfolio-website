import { useEffect, useRef } from 'react';

// A pixel-art spiral galaxy with a black hole at its core (a "purple singularity"),
// drawn at low resolution on a plain 2D canvas and scaled up crisp. No 3D library.
// The two glowing worlds orbiting in its arms are the professional and creative sides.
const W = 128, H = 80, CX = 64, CY = 40;
const TILT = 0.5;        // how flat the galaxy disk looks (1 = face-on)
const HORIZON = 6;       // black hole radius, in pixels
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);

const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
// Brightest to faintest. Dithering between neighbors gives the pixel-art gradient.
const DISK = ['#FFF4FF', '#F0C6FF', '#C68CFF', '#8B4FE8', '#4E2A9E'].map(hex);
const ARMS = ['#E9DEFF', '#B79BFF', '#8466E6', '#4F3BA3', '#2A1F5C'].map(hex);
const RING = hex('#FBF5FF');
const PRO = { core: hex('#DDE2FF'), body: hex('#8C9BFF'), halo: hex('#4F5BD6') };
const FUN = { core: hex('#FFF6E0'), body: hex('#FFD23F'), halo: hex('#FF5D8F') };

// Fixed, seeded star field so it looks the same on every visit.
const STARS = (() => {
  let s = 7; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  return Array.from({ length: 70 }, () => ({ x: (rnd() * W) | 0, y: (rnd() * H) | 0, p: rnd() * 6.28, sp: 0.5 + rnd() * 1.5 }));
})();

const ramp = (pal, v, th) => {
  // v in 0..1 → pick a palette step, dithered at the boundary.
  const f = Math.min(0.999, Math.max(0, 1 - v)) * (pal.length - 1);
  const i = Math.floor(f);
  return pal[f - i > th ? Math.min(pal.length - 1, i + 1) : i];
};

function draw(ctx, img, t) {
  const px = img.data;
  px.fill(0);
  const put = (x, y, c, a = 255) => {
    if (x < 0 || y < 0 || x >= W || y >= H) return;
    const i = (y * W + x) * 4; px[i] = c[0]; px[i + 1] = c[1]; px[i + 2] = c[2]; px[i + 3] = a;
  };

  for (const s of STARS) {
    const b = 0.5 + 0.5 * Math.sin(t * s.sp + s.p);
    if (b > 0.35) put(s.x, s.y, b > 0.8 ? RING : ARMS[2], (b * 255) | 0);
  }

  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const th = BAYER[(y % 4) * 4 + (x % 4)];
    const sx = x - CX + 0.5, sy = y - CY + 0.5;
    const rs = Math.hypot(sx, sy);                 // distance on screen
    const dy = sy / TILT, r = Math.hypot(sx, dy);  // distance in the galaxy's own plane
    const ang = Math.atan2(dy, sx);

    // Accretion disk: hot, bright and swirling close in.
    let disk = 0;
    if (r < 19) {
      const fall = 1 - Math.max(0, r - HORIZON) / 14;
      disk = fall * (0.78 + 0.22 * Math.sin(ang * 3 - r * 0.9 + t * 3.2));
    }
    // The near edge of the disk crosses in front of the hole as a thin bright band.
    const inFront = sy > 0.4 && sy < 2.6 && disk > 0.5;

    if (rs < HORIZON && !inFront) { put(x, y, [0, 0, 0]); continue; }
    if (rs < HORIZON + 1.3 && !inFront) { if (th < 0.9) put(x, y, RING); continue; }

    // Light from the far side of the disk, bent up and over the hole.
    if (sy < 0 && rs < HORIZON + 4 && Math.abs(sx) < HORIZON + 4) {
      const v = 1 - (rs - HORIZON - 1.3) / 2.7;
      if (v > th * 0.8) { put(x, y, ramp(DISK, 0.55 + v * 0.4, th)); continue; }
    }

    if (disk > 0.12 + th * 0.25) { put(x, y, ramp(DISK, disk, th)); continue; }

    // Spiral arms winding into the core, slowly turning.
    if (r > 9 && r < 66) {
      const arm = Math.cos(2 * (ang - 1.85 * Math.log(r) + t * 0.45));
      const dust = Math.cos(2 * (ang - 1.85 * Math.log(r) + t * 0.45) - 0.9);
      let v = Math.max(0, (arm - 0.25) / 0.75) * Math.exp(-(r - 9) / 30);
      v += 0.22 * Math.exp(-(r - 9) / 14);           // soft central bulge
      if (dust > 0.85) v *= 0.45;                    // darker dust lanes
      if (v > 0.08 + th * 0.22) put(x, y, ramp(ARMS, Math.min(1, v * 1.25), th));
    }
  }

  // The two worlds, orbiting in the arms. Outer one moves slower, like real orbits.
  const world = (rad, a, c) => {
    const wx = Math.round(CX + rad * Math.cos(a)), wy = Math.round(CY + rad * Math.sin(a) * TILT);
    // A chunky 2x2-core pixel "planet" with a body and a glowing halo, so it reads against the arms.
    for (let oy = -3; oy <= 2; oy++) for (let ox = -3; ox <= 2; ox++) {
      const ex = ox + 0.5, ey = oy + 0.5, d = Math.hypot(ex, ey);
      if (d < 1) put(wx + ox, wy + oy, c.core);
      else if (d < 2) put(wx + ox, wy + oy, c.body);
      else if (d < 3) put(wx + ox, wy + oy, c.halo, 170);
    }
  };
  world(27, 2.4 + t * 0.42, PRO);
  world(45, -0.5 + t * 0.26, FUN);

  ctx.putImageData(img, 0, 0);
}

export default function PixelGalaxy() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    const img = ctx.createImageData(W, H);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0, last = 0, t = 0, onScreen = true;

    const frame = (now) => {
      raf = requestAnimationFrame(frame);
      if (!onScreen || document.hidden || now - last < 80) return; // ~12 fps suits pixel art and saves battery
      if (document.documentElement.classList.contains('universe-open')) return; // hidden behind the 3D view
      last = now; t += 0.03;
      draw(ctx, img, t);
    };
    draw(ctx, img, 0);
    if (!reduce) raf = requestAnimationFrame(frame);

    const io = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; });
    io.observe(canvas);
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, []);

  return <canvas ref={ref} width={W} height={H} className="pixel-galaxy" aria-hidden="true" />;
}
