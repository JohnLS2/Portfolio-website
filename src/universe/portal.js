import { animate } from 'motion/react';

// The page-side half of the black-hole transition.
// suckIn: every layer of the page spirals into one point (the black hole in the hero card)
// while an event horizon grows from that point until the screen is black.
// spitOut: the reverse, ending with a flash, as the page is thrown back out of the hole.

const EASE_IN = [0.62, 0, 0.88, 0.42];   // accelerating: being pulled in
const EASE_OUT = [0.08, 0.62, 0.36, 1];  // decelerating: being thrown out
const SPIN = 220;                         // degrees the page turns on its way in
const TINY = 0.025;
const nextFrames = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

// Animated one by one (not as one wrapper), because a transformed wrapper would
// break the fixed and sticky layers inside it (sky, nav, roadmap).
const LAYER_SELECTORS = ['.sky', '.nav', '.roadmap', 'main', '.footer'];
const layers = () => LAYER_SELECTORS.map((s) => document.querySelector(s)).filter(Boolean);

function aimAt(els, { x, y }) {
  for (const el of els) {
    const r = el.getBoundingClientRect();
    el.style.transformOrigin = `${x - r.left}px ${y - r.top}px`;
    el.style.willChange = 'transform, opacity, filter';
  }
}

function release(els) {
  for (const el of els) {
    for (const p of ['transform', 'transform-origin', 'opacity', 'filter', 'will-change']) el.style.removeProperty(p);
  }
}

let hole, flash;
function ensureOverlays() {
  if (!hole) {
    hole = document.createElement('div');
    hole.className = 'portal-hole';
    hole.setAttribute('aria-hidden', 'true');
    flash = document.createElement('div');
    flash.className = 'portal-flash';
    flash.setAttribute('aria-hidden', 'true');
    document.body.append(hole, flash);
  }
}

// Size the hole so that, at full scale, its black centre covers the whole screen from that point.
function place(el, { x, y }, coverFraction) {
  const reach = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const size = (reach * 2) / coverFraction;
  Object.assign(el.style, { left: `${x - size / 2}px`, top: `${y - size / 2}px`, width: `${size}px`, height: `${size}px` });
}

// Where the black hole in the hero card is on screen right now.
export function holePoint() {
  const c = document.querySelector('.hero__portal .pixel-galaxy') || document.querySelector('.hero__portal');
  if (!c) return { x: innerWidth / 2, y: innerHeight / 2 };
  const r = c.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}

// Instantly black out the screen around a point (used when arriving straight from a #universe link,
// and between the universe closing and the page coming back).
export function coverBlack(point) {
  ensureOverlays();
  place(hole, point, 0.6);
  hole.style.opacity = '1';
  hole.style.transform = 'scale(1)';
}

// The universe has taken over the screen (it opens on a white flash): drop the black disc,
// which sits above the app's layer and would otherwise hide it.
export function clearHole() {
  if (hole) { hole.style.opacity = '0'; hole.style.transform = 'scale(0)'; }
}

export async function suckIn(point, reduce) {
  ensureOverlays();
  const els = layers();
  place(hole, point, 0.6);
  if (reduce) {
    hole.style.transform = 'scale(1)';
    await animate(hole, { opacity: [0, 1] }, { duration: 0.35 });
    return;
  }
  aimAt(els, point);
  hole.style.opacity = '1';
  await Promise.all([
    animate(els, {
      scale: [1, TINY],
      rotate: [0, -SPIN],
      opacity: [1, 1, 0],
      filter: ['blur(0px) brightness(1)', 'blur(4px) brightness(1.6)'],
    }, { duration: 1.15, ease: EASE_IN, opacity: { duration: 1.15, times: [0, 0.75, 1] } }),
    animate(hole, { scale: [0, 1] }, { duration: 0.8, delay: 0.38, ease: EASE_IN }),
  ]);
}

export async function spitOut(point, reduce) {
  ensureOverlays();
  const els = layers();
  place(hole, point, 0.6);
  if (reduce) {
    await animate(hole, { opacity: [1, 0] }, { duration: 0.35 });
    await nextFrames();
    release(els);
    return;
  }
  aimAt(els, point);
  place(flash, point, 1);
  await Promise.all([
    animate(els, {
      scale: [TINY, 1],
      rotate: [SPIN, 0],
      opacity: [0, 1, 1],
      filter: ['blur(4px) brightness(1.6)', 'blur(0px) brightness(1)'],
    }, { duration: 1.05, ease: EASE_OUT, opacity: { duration: 1.05, times: [0, 0.25, 1] } }),
    animate(hole, { scale: [1, 0] }, { duration: 0.75, ease: EASE_OUT }),
    animate(flash, { scale: [0.05, 1], opacity: [1, 0] }, { duration: 0.7, ease: 'easeOut' }),
  ]);
  await nextFrames(); // the animation library writes its final values on finish; clear them after that
  release(els);
  hole.style.opacity = '0';
}
