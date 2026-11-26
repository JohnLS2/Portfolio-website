import { useEffect, useRef } from 'react';

// Full-page star field. Near the pointer, each star links to its nearest neighbours,
// drawing constellation lines that fade in as you approach and fade out as you leave.
// Colours come from CSS tokens (--sky-star, --sky-line, --sky-glow), so it follows the theme.
const LINK_RADIUS = 190;   // how far from the pointer stars start connecting
const MAX_LINK = 120;      // longest line between two stars
const NEIGHBOURS = 2;      // links per star: 2 gives constellation chains, not a web
const PARALLAX = 0.06;     // how much the sky shifts as you scroll

export default function ConstellationSky() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0, h = 0, dpr = 1, stars = [], colors = {}, raf = 0, last = 0;
    const pointer = { x: -9999, y: -9999, strength: 0, target: 0, lastMove: 0 };

    const readColors = () => {
      const s = getComputedStyle(document.documentElement);
      colors = { star: s.getPropertyValue('--sky-star').trim(), line: s.getPropertyValue('--sky-line').trim(), glow: s.getPropertyValue('--sky-glow').trim() };
    };

    const seed = () => {
      const count = Math.min(260, Math.round((w * h) / 6000));
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.06, vy: (Math.random() - 0.5) * 0.06,
        r: Math.random() < 0.12 ? 1.6 + Math.random() * 0.8 : 0.6 + Math.random() * 0.9,
        tw: Math.random() * Math.PI * 2, ts: 0.6 + Math.random() * 1.4,
      }));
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

    const draw = (time) => {
      ctx.clearRect(0, 0, w, h);
      const shift = (window.scrollY * PARALLAX) % h;
      const t = time / 1000;

      // Ease the line strength toward its target so lines fade rather than pop.
      pointer.target = performance.now() - pointer.lastMove < 1400 ? 1 : 0;
      pointer.strength += (pointer.target - pointer.strength) * 0.08;

      const near = [];
      ctx.fillStyle = colors.star;
      for (const s of stars) {
        if (!reduce) {
          s.x += s.vx; s.y += s.vy;
          if (s.x < -5) s.x = w + 5; else if (s.x > w + 5) s.x = -5;
          if (s.y < -5) s.y = h + 5; else if (s.y > h + 5) s.y = -5;
        }
        let y = s.y - shift; if (y < -5) y += h + 10;
        const twinkle = reduce ? 0.8 : 0.55 + 0.45 * Math.sin(t * s.ts + s.tw);
        ctx.globalAlpha = twinkle * 0.9;
        ctx.beginPath(); ctx.arc(s.x, y, s.r, 0, Math.PI * 2); ctx.fill();
        if (pointer.strength > 0.02) {
          const d = Math.hypot(s.x - pointer.x, y - pointer.y);
          if (d < LINK_RADIUS) near.push({ x: s.x, y, r: s.r, k: 1 - d / LINK_RADIUS });
        }
      }

      if (near.length > 1) {
        const drawn = new Set();
        ctx.lineCap = 'round';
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
