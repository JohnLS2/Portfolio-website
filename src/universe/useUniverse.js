import { lazy, useCallback, useEffect, useRef, useState } from 'react';
import { clearHole, coverBlack, holePoint, spitOut, suckIn } from './portal';

// Opening and closing the 3D universe: the black-hole transition, the #universe link,
// and the browser's Back button. The 3D code is its own download, fetched on demand.

const load = () => import('./Universe');
export const Universe = lazy(load);
let pending = null;
export const preloadUniverse = () => (pending ??= load());

const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const twoFrames = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

export function useUniverse() {
  const [stage, setStageState] = useState(null);      // null | 'arrive' | 'leave'
  const [hidden, setHidden] = useState(false);        // the page is behind the universe
  const stageRef = useRef(null), origin = useRef(null), busy = useRef(false), pushed = useRef(false);

  const setStage = (s) => { stageRef.current = s; setStageState(s); };
  const hidePage = (on) => { document.documentElement.classList.toggle('universe-open', on); setHidden(on); };

  // fromLink: arrived on a #universe URL, so skip the suck-in (there was nothing to suck).
  // push: add a history entry, so the browser's Back button leaves the universe.
  const open = useCallback(async ({ fromLink = false, push = !fromLink } = {}) => {
    if (busy.current || stageRef.current) return;
    busy.current = true;
    const point = holePoint();
    origin.current = point;
    const loading = preloadUniverse();
    if (push) { history.pushState({ universe: true }, '', '#universe'); pushed.current = true; }
    if (fromLink) coverBlack(point);
    else await suckIn(point, reduceMotion());
    hidePage(true);
    try {
      await loading;
    } catch {
      // The 3D download failed (offline?): put the page back.
      pending = null; hidePage(false); await spitOut(point, reduceMotion()); busy.current = false; return;
    }
    setStage('arrive');
    await twoFrames(); // the universe is mounted and showing its white flash
    clearHole();
    busy.current = false;
  }, []);

  const requestClose = useCallback(() => {
    if (stageRef.current !== 'arrive') return;
    if (pushed.current) { history.back(); return; } // popstate below does the rest
    history.replaceState(null, '', window.location.pathname + window.location.search);
    setStage('leave');
  }, []);

  // Called by the universe once its camera has dived back into the black hole.
  const left = useCallback(async () => {
    coverBlack(origin.current);
    setStage(null);
    hidePage(false);
    await twoFrames();
    await spitOut(origin.current, reduceMotion());
    document.querySelector('.hero__portal')?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    const onPop = () => {
      const wantsUniverse = window.location.hash === '#universe';
      if (!wantsUniverse && stageRef.current === 'arrive') { pushed.current = false; setStage('leave'); }
      else if (wantsUniverse && !stageRef.current) { pushed.current = true; open({ push: false }); } // Forward button
    };
    window.addEventListener('popstate', onPop);
    // Opened straight from a #universe link: start on the next frame, once the page has laid out.
    const raf = window.location.hash === '#universe' ? requestAnimationFrame(() => open({ fromLink: true })) : 0;
    return () => { window.removeEventListener('popstate', onPop); cancelAnimationFrame(raf); };
  }, [open]);

  return { stage, hidden, open, requestClose, left };
}
