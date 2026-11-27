import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import hand from '../assets/cursor-hand.png';
import hand2x from '../assets/cursor-hand@2x.png';

// The big glowing hand inside the galaxy card, drawn on the page so it can animate:
// when the mouse rests for a moment, the hand taps like it's clicking and a ring ripples
// from the fingertip, inviting a click. It stops while the mouse moves, so aiming stays steady.
// Only for mouse users who allow motion; everyone else gets the still hand pointer from App.css.
// While the drawn hand exists, App.css hides the real pointer inside the card.
const TIP_X = 25; // fingertip position inside the 60px hand image
const TIP_Y = 10;
const REST_MS = 500; // how long the mouse must stay still before the tapping starts
const QUERY = '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)';

export default function CardPointer({ target }) {
  const [enabled, setEnabled] = useState(false);
  const hand$ = useRef(null);

  useEffect(() => {
    const mq = window.matchMedia(QUERY);
    const sync = () => setEnabled(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    const card = target.current;
    if (!enabled || !card) return undefined;
    let timer;
    let last = null;
    const node = () => hand$.current;

    const rest = () => { const n = node(); if (n) n.dataset.resting = ''; };
    const hide = () => {
      clearTimeout(timer);
      const n = node();
      if (n) { delete n.dataset.shown; delete n.dataset.resting; delete n.dataset.down; }
    };
    const move = (e) => {
      if (e.pointerType !== 'mouse') return;
      const n = node();
      if (!n) return;
      last = [e.clientX, e.clientY];
      n.style.transform = `translate(${e.clientX - TIP_X}px, ${e.clientY - TIP_Y}px)`;
      n.dataset.shown = '';
      delete n.dataset.resting;
      clearTimeout(timer);
      timer = setTimeout(rest, REST_MS);
    };
    const down = (e) => {
      if (e.pointerType !== 'mouse') return;
      const n = node();
      if (n) { n.dataset.down = ''; delete n.dataset.resting; }
      clearTimeout(timer);
    };
    const up = () => { const n = node(); if (n) delete n.dataset.down; };
    // If the page scrolls the card out from under a resting mouse, put the real pointer back.
    const scrolled = () => {
      if (!last || !node()?.dataset.shown) return;
      const under = document.elementFromPoint(last[0], last[1]);
      if (!under || !card.contains(under)) hide();
    };

    card.addEventListener('pointerenter', move);
    card.addEventListener('pointermove', move);
    card.addEventListener('pointerleave', hide);
    card.addEventListener('pointerdown', down);
    card.addEventListener('pointerup', up);
    card.addEventListener('click', hide); // the universe opens and covers the page
    window.addEventListener('scroll', scrolled, { passive: true });
    return () => {
      hide();
      card.removeEventListener('pointerenter', move);
      card.removeEventListener('pointermove', move);
      card.removeEventListener('pointerleave', hide);
      card.removeEventListener('pointerdown', down);
      card.removeEventListener('pointerup', up);
      card.removeEventListener('click', hide);
      window.removeEventListener('scroll', scrolled);
    };
  }, [enabled, target]);

  if (!enabled) return null;
  return createPortal(
    <span ref={hand$} className="card-pointer" aria-hidden="true">
      <span className="card-pointer__ring" />
      <img src={hand} srcSet={`${hand} 1x, ${hand2x} 2x`} width="60" height="60" alt="" />
    </span>,
    document.body,
  );
}
