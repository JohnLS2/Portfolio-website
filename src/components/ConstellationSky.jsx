import { useEffect, useRef } from 'react';

// The living sky behind the whole page, drawn on one canvas:
// - nebula clouds that slowly drift and breathe
// - stars at different depths: near ones shift more with scroll and the pointer (parallax)
// - constellation lines linking stars near the pointer
// - a soft light that follows the pointer, shooting stars, and warp streaks on fast scrolls
// Colours come from CSS tokens (--sky-star, --sky-line, --sky-glow), so it follows the theme.
// Reduced motion: a still sky (nebula and stars), lines still answer the pointer.
const LINK_RADIUS = 190;   // how far from the pointer stars start connecting
const MAX_LINK = 120;      // longest line between two stars
const NEIGHBOURS = 2;      // links per star: 2 gives constellation chains, not a web
const PARALLAX = 0.1;      // how much the nearest stars shift as you scroll
const TILT = 22;           // how far (px) the nearest stars lean away from the pointer
const NEBULA = [           // [x, y, size (fraction of the larger side), colour, drift phase]
  [0.12, 0.18, 0.75, '#6A3FD1', 0.0],
  [0.88, 0.32, 0.65, '#4F5BD6', 1.7],
  [0.55, 0.78, 0.8, '#9B5CFF', 3.1],
  [0.95, 0.92, 0.5, '#FF8BD8', 4.4],
  [0.05, 0.7, 0.45, '#FF8BD8', 5.2],
];

const rgb = (hex) => {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

// A soft round light, pre-rendered once and scaled when drawn (much cheaper than a live gradient).
function glowSprite(hex) {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const x = c.getContext('2d'); const [r, g, b] = rgb(hex);
  const grad = x.createRadialGradient(128, 128, 0, 128, 128, 128);
  grad.addColorStop(0, `rgba(${r},${g},${b},1)`);
  grad.addColorStop(0.45, `rgba(${r},${g},${b},0.35)`);
  grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
  x.fillStyle = grad; x.fillRect(0, 0, 256, 256);
  return c;
}

export default function ConstellationSky() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0, h = 0, dpr = 1, stars = [], colors = {}, raf = 0, last = 0, dark = true;
    let clouds = [], cursorSprite = null, shooters = [], nextShot = 3000;
    let lastScroll = window.scrollY, scrollVel = 0;
    const pointer = { x: -9999, y: -9999, strength: 0, target: 0, lastMove: 0, nx: 0, ny: 0, sx: 0, sy: 0, gx: -9999, gy: -9999 };

    const readColors = () => {
      const s = getComputedStyle(document.documentElement);
      colors = { star: s.getPropertyValue('--sky-star').trim(), line: s.getPropertyValue('--sky-line').trim(), glow: s.getPropertyValue('--sky-glow').trim() };
      dark = document.documentElement.dataset.theme !== 'light';
      clouds = NEBULA.map(([x, y, size, hex, ph]) => ({ x, y, size, ph, sprite: glowSprite(hex) }));
      cursorSprite = glowSprite(colors.glow || '#9B5CFF');
    };

    const seed = () => {
      const count = Math.min(300, Math.round((w * h) / 5200));
      stars = Array.from({ length: count }, () => {
        const z = 0.25 + Math.random() ** 1.6 * 0.75; // most stars far away, a few close
        return {
          x: Math.random() * w, y: Math.random() * h, z,
          vx: (Math.random() - 0.5) * 0.06 * z, vy: (Math.random() - 0.5) * 0.06 * z,
          r: (Math.random() < 0.12 ? 1.5 + Math.random() * 0.8 : 0.5 + Math.random() * 0.8) * (0.6 + z * 0.6),
          tw: Math.random() * Math.PI * 2, ts: 0.6 + Math.random() * 1.4,
        };
      });
    };

    const resize = () => {
      const nw = window.innerWidth, nh = window.innerHeight;
      // Phones resize the viewport when the address bar hides; keep the same stars then.
      const reseed = Math.abs(nw - w) > 1 || Math.abs(nh - h) > 160 || !stars.length;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = nw; h = nh;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (reseed) seed();
      if (reduce) draw(0);
    };

    const drawNebula = (t) => {
      const big = Math.max(w, h);
      ctx.globalCompositeOperation = dark ? 'lighter' : 'source-over';
      for (const c of clouds) {
        const size = big * c.size * (1 + (reduce ? 0 : 0.06 * Math.sin(t * 0.11 + c.ph)));
        // Clouds are the farthest layer: they drift slowly and barely move with scroll.
        let cx = c.x * w + (reduce ? 0 : Math.sin(t * 0.045 + c.ph) * w * 0.05) - pointer.sx * 8;
        let cy = c.y * h + (reduce ? 0 : Math.cos(t * 0.038 + c.ph) * h * 0.05) - pointer.sy * 8 - window.scrollY * 0.03;
        const span = h + size; cy = ((cy + size / 2) % span + span) % span - size / 2;
        ctx.globalAlpha = (dark ? 0.13 : 0.07) * (reduce ? 1 : 0.8 + 0.2 * Math.sin(t * 0.17 + c.ph * 2));
        ctx.drawImage(c.sprite, cx - size / 2, cy - size / 2, size, size);
      }
      // A soft light that trails the pointer.
      if (pointer.strength > 0.02 && cursorSprite) {
        const s = 520;
        ctx.globalAlpha = (dark ? 0.12 : 0.08) * pointer.strength;
        ctx.drawImage(cursorSprite, pointer.gx - s / 2, pointer.gy - s / 2, s, s);
      }
      ctx.globalCompositeOperation = 'source-over';
    };

    const drawShooters = (time) => {
      if (reduce) return;
      if (time > nextShot) {
        const fromLeft = Math.random() < 0.5;
        shooters.push({
          x: (fromLeft ? 0.05 + Math.random() * 0.5 : 0.45 + Math.random() * 0.5) * w,
          y: Math.random() * h * 0.45,
          a: (fromLeft ? 0.35 : Math.PI - 0.35) + (Math.random() - 0.5) * 0.3,
          v: 11 + Math.random() * 6, life: 0, len: 90 + Math.random() * 90,
        });
        nextShot = time + 3500 + Math.random() * 6000;
      }
      ctx.lineCap = 'round';
      shooters = shooters.filter((s) => {
        s.life += 1 / 28; s.x += Math.cos(s.a) * s.v; s.y += Math.sin(s.a) * s.v;
        if (s.life >= 1) return false;
        const fade = Math.sin(s.life * Math.PI);
        const tx = s.x - Math.cos(s.a) * s.len, ty = s.y - Math.sin(s.a) * s.len;
        const grad = ctx.createLinearGradient(tx, ty, s.x, s.y);
        const [r, g, b] = rgb(colors.line || '#E3CCFF');
        grad.addColorStop(0, `rgba(${r},${g},${b},0)`);
        grad.addColorStop(1, `rgba(${r},${g},${b},${0.9 * fade})`);
        ctx.globalAlpha = 1; ctx.strokeStyle = grad; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(s.x, s.y); ctx.stroke();
        ctx.globalAlpha = fade; ctx.fillStyle = colors.star;
        ctx.beginPath(); ctx.arc(s.x, s.y, 1.6, 0, Math.PI * 2); ctx.fill();
        return true;
      });
    };

    const draw = (time) => {
      ctx.clearRect(0, 0, w, h);
      const t = time / 1000;

      // Ease the pointer-driven values so everything glides rather than snaps.
      pointer.target = performance.now() - pointer.lastMove < 1400 ? 1 : 0;
      pointer.strength += (pointer.target - pointer.strength) * 0.08;
      pointer.sx += (pointer.nx - pointer.sx) * 0.05;
      pointer.sy += (pointer.ny - pointer.sy) * 0.05;
      if (pointer.gx < -9000) { pointer.gx = pointer.x; pointer.gy = pointer.y; }
      pointer.gx += (pointer.x - pointer.gx) * 0.12;
      pointer.gy += (pointer.y - pointer.gy) * 0.12;
      const sy = window.scrollY;
      scrollVel += ((sy - lastScroll) - scrollVel) * 0.3; lastScroll = sy;
      const warp = reduce ? 0 : Math.max(-60, Math.min(60, scrollVel * 0.9));

      drawNebula(t);

      const near = [];
      ctx.fillStyle = colors.star; ctx.strokeStyle = colors.star; ctx.lineCap = 'round';
      for (const s of stars) {
        if (!reduce) {
          s.x += s.vx; s.y += s.vy;
          if (s.x < -5) s.x = w + 5; else if (s.x > w + 5) s.x = -5;
          if (s.y < -5) s.y = h + 5; else if (s.y > h + 5) s.y = -5;
        }
        // Near stars (high z) move more with scroll and lean further from the pointer: depth.
        const x = s.x - pointer.sx * TILT * s.z;
        let y = s.y - ((sy * PARALLAX * s.z) % h) - pointer.sy * TILT * s.z;
        if (y < -5) y += h + 10; else if (y > h + 5) y -= h + 10;
        const twinkle = reduce ? 0.8 : 0.55 + 0.45 * Math.sin(t * s.ts + s.tw);
        ctx.globalAlpha = twinkle * (0.45 + 0.5 * s.z);
        const streak = warp * s.z;
        if (Math.abs(streak) > 2) {
          // Fast scroll: stars stretch into short streaks, like jumping to warp.
          ctx.lineWidth = s.r * 1.6;
          ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + streak); ctx.stroke();
        } else {
          ctx.beginPath(); ctx.arc(x, y, s.r, 0, Math.PI * 2); ctx.fill();
        }
        if (pointer.strength > 0.02) {
          const d = Math.hypot(x - pointer.x, y - pointer.y);
          if (d < LINK_RADIUS) near.push({ x, y, r: s.r, k: 1 - d / LINK_RADIUS });
        }
      }

      if (near.length > 1) {
        const drawn = new Set();
        near.forEach((a, i) => {
          const others = near
            .map((b, j) => ({ j, d: Math.hypot(a.x - b.x, a.y - b.y) }))
            .filter((o) => o.j !== i && o.d < MAX_LINK)
            .sort((p, q) => p.d - q.d)
            .slice(0, NEIGHBOURS);
          for (const { j, d } of others) {
            const key = i < j ? `${i}-${j}` : `${j}-${i}`;
            if (drawn.has(key)) continue;
            drawn.add(key);
            const b = near[j];
            const alpha = Math.min(a.k, b.k) * (1 - d / MAX_LINK) * pointer.strength;
            // Wide soft stroke for the glow, then a thin bright line on top.
            ctx.globalAlpha = alpha * 0.35; ctx.strokeStyle = colors.glow; ctx.lineWidth = 4;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
            ctx.globalAlpha = alpha; ctx.strokeStyle = colors.line; ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
          // Linked stars glow a little brighter.
          ctx.globalAlpha = a.k * pointer.strength * 0.5; ctx.fillStyle = colors.glow;
          ctx.beginPath(); ctx.arc(a.x, a.y, a.r + 2.5, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = colors.star;
        });
      }

      drawShooters(time);
      ctx.globalAlpha = 1;
    };

    const loop = (time) => {
      raf = requestAnimationFrame(loop);
      if (time - last < 33) return; // ~30 fps is plenty for a background
      if (document.documentElement.classList.contains('universe-open')) return; // hidden behind the 3D view
      last = time;
      draw(time);
    };

    const onMove = (e) => {
      pointer.nx = e.clientX / w - 0.5; pointer.ny = e.clientY / h - 0.5;
      // Over the stack constellations, step back so the two sets of lines don't compete.
      if (e.target instanceof Element && e.target.closest('[data-sky-quiet]')) { pointer.lastMove = 0; return; }
      pointer.x = e.clientX; pointer.y = e.clientY; pointer.lastMove = performance.now();
      if (reduce) requestAnimationFrame(draw);
    };
    const onLeave = () => { pointer.lastMove = 0; };
    const onVisibility = () => { cancelAnimationFrame(raf); if (!document.hidden && !reduce) raf = requestAnimationFrame(loop); };
    const onScroll = () => { if (reduce) requestAnimationFrame(draw); };

    readColors(); resize();
    if (reduce) draw(0); else raf = requestAnimationFrame(loop);

    const themeWatch = new MutationObserver(() => { readColors(); if (reduce) draw(0); });
    themeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      cancelAnimationFrame(raf); themeWatch.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return <canvas ref={ref} className="sky" aria-hidden="true" />;
}
