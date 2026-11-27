/* oxlint-disable react/immutability -- React Three Fiber moves the camera every frame by design. */
import { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Stars } from '@react-three/drei';
import { toast } from 'sonner';
import * as THREE from 'three';
import Galaxy from './Galaxy';
import Worlds from './Worlds';
import ProWorld, { SlideRings } from './ProWorld';
import PlanetSlides from './Slides';
import PanelBody from './Panels';
import { PRO_OBJECTS, WORLDS } from './worlds-data';

// The 3D universe. Loaded only when someone heads for it, so the simple page stays light.
// stage 'arrive': thrown out of the singularity, camera blasts backwards into the galaxy.
// stage 'leave':  camera dives back into the black hole until the screen is black, then onLeft().
// view 'space': choose a world. view 'pro': on the professional world, four objects orbit it.

const ARRIVE = 2.3, LEAVE = 1.35;            // seconds

// Resting camera. On narrow (phone) screens it sits higher and further back, so the whole
// galaxy and both worlds fit instead of just the black hole.
function homeFor(aspect) {
  if (aspect >= 0.8) return { d: 24, el: 0.55 };
  const fit = 13 / (Math.tan((50 / 2) * (Math.PI / 180)) * aspect); // the creative world's orbit (11.5) plus its size
  return { d: Math.min(80, Math.max(25, fit)), el: 0.95 };
}
const easeOut = (t) => 1 - (1 - t) ** 3;
const easeIn = (t) => t * t * t;
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const lerp = (a, b, t) => a + (b - a) * t;
const V = THREE.Vector3;
const UP = new V(0, 1, 0);

function spot(d, el, az) {
  return new V(d * Math.cos(el) * Math.sin(az), d * Math.sin(el), d * Math.cos(el) * Math.cos(az));
}
function place(camera, d, el, az) {
  camera.position.copy(spot(d, el, az));
  camera.lookAt(0, 0, 0);
}

function Director({ stage, reduce, flashRef, veilRef, onArrived, onLeft }) {
  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);
  const t = useRef(0), from = useRef(null), done = useRef(false);

  useEffect(() => {
    t.current = 0; done.current = false;
    if (stage === 'leave') {
      const p = camera.position, d = p.length();
      from.current = { d, el: Math.asin(p.y / d), az: Math.atan2(p.x, p.z), fov: camera.fov };
    }
  }, [stage, camera]);

  useFrame((_, dt) => {
    if (done.current) return;
    const k = (t.current = reduce ? 1 : Math.min(1, t.current + Math.min(dt, 1 / 30) / (stage === 'arrive' ? ARRIVE : LEAVE)));
    if (stage === 'arrive') {
      const e = easeOut(k), home = homeFor(size.width / size.height);
      place(camera, lerp(1.75, home.d, e), lerp(0.04, home.el, e), 0.9 + (1 - e) * Math.PI * 1.7);
      camera.fov = lerp(100, 50, e); camera.updateProjectionMatrix();
      if (flashRef.current) flashRef.current.style.opacity = String(Math.max(0, 1 - k * 2.4));
      if (k === 1) { done.current = true; onArrived(); }
    } else {
      const s = from.current, e = easeIn(k);
      place(camera, lerp(s.d, 0.9, e), lerp(s.el, 0.05, e), s.az + e * Math.PI * 1.3);
      camera.fov = lerp(s.fov, 105, e); camera.updateProjectionMatrix();
      if (veilRef.current) veilRef.current.style.opacity = String(Math.min(1, Math.max(0, (k - 0.55) / 0.4)));
      if (k === 1) { done.current = true; onLeft(); }
    }
  });
  return null;
}

// The arrival intro: right after landing, the camera visits each world, then settles on the overview.
function IntroTour({ worldPos, reduce, onDone }) {
  const camera = useThree((s) => s.camera), size = useThree((s) => s.size);
  const t = useRef(0), start = useRef(null);
  useFrame((_, dt) => {
    if (!start.current) {
      const fwd = new V(); camera.getWorldDirection(fwd);
      start.current = { pos: camera.position.clone(), look: camera.position.clone().add(fwd.multiplyScalar(camera.position.length())) };
    }
    const az = Math.atan2(start.current.pos.x, start.current.pos.z);
    const h = homeFor(size.width / size.height);
    const home = { pos: spot(h.d, h.el, az), look: new V() };
    const near = (key) => {
      const w = worldPos.current[key].clone();
      return { pos: w.clone().add(w.clone().setY(0).normalize().multiplyScalar(6.5)).add(new V(0, 2.6, 0)), look: w };
    };
    // Keyframes: [seconds to get there, seconds to hold, where]
    const keys = [[1.7, 0.9, () => near('pro')], [1.7, 0.9, () => near('fun')], [1.6, 0, () => home]];
    const total = keys.reduce((s, [a, b]) => s + a + b, 0);
    t.current = reduce ? total : Math.min(total, t.current + Math.min(dt, 1 / 30));
    let acc = 0, from = start.current;
    // The last move ends exactly at `total`, so finish there (a <= check alone would never let go).
    for (const [go, hold, where] of t.current >= total ? [] : keys) {
      const to = where();
      if (t.current <= acc + go) {
        const e = easeInOut((t.current - acc) / go);
        camera.position.lerpVectors(from.pos, to.pos, e);
        camera.lookAt(new V().lerpVectors(from.look, to.look, e));
        return;
      }
      acc += go;
      if (t.current <= acc + hold) { camera.position.copy(to.pos); camera.lookAt(to.look); return; }
      acc += hold; from = to;
    }
    camera.position.copy(home.pos); camera.lookAt(0, 0, 0);
    onDone();
  });
  return null;
}

// Flies the camera to a world and holds it there (with a little pointer parallax), or flies it
// back out to the overview. With a panel open on a wide screen, the world slides left to make room.
function CamRig({ view, panel, mode, slide, worldPos, reduce, onReturned }) {
  const camera = useThree((s) => s.camera), size = useThree((s) => s.size), pointer = useThree((s) => s.pointer);
  const look = useRef(null);
  useFrame((_, dt) => {
    if (!look.current) {
      const f = new V(); camera.getWorldDirection(f);
      look.current = camera.position.clone().add(f.multiplyScalar(camera.position.length()));
    }
    const k = reduce ? 1 : 1 - Math.exp(-Math.min(dt, 0.1) * 2.6);
    const aspect = size.width / size.height;
    let pos, at;
    if (view !== 'space') {
      const w = worldPos.current[view];
      at = w.clone();
      const out = w.clone().setY(0).normalize();
      if (mode === 'slides') {
        out.applyAxisAngle(UP, 1.25 + slide * 0.26); // side-on, so the black hole stays out of frame; each slide turns a little
        pos = w.clone().add(out.multiplyScalar(aspect < 0.8 ? 8.5 : 5.8)).add(new V(0, 1.1, 0));
      } else {
        pos = w.clone().add(out.multiplyScalar(aspect < 0.8 ? 11 : 7.6)).add(new V(0, 2.8, 0));
      }
      const right = new V().crossVectors(at.clone().sub(pos), UP).normalize();
      if (!reduce) pos.add(right.clone().multiplyScalar(pointer.x * (mode === 'slides' ? 0.25 : 0.5))).add(new V(0, pointer.y * 0.2, 0));
      if (mode === 'slides') {
        // Wide: slide the view left so the planet sits on the right. Narrow: look lower so it sits at the top.
        if (aspect >= 1.1) { const shift = right.multiplyScalar(-2.6); pos.add(shift); at.add(shift); }
        else at.add(new V(0, -2.6, 0));
      } else if (panel && aspect >= 1.1) { const shift = right.multiplyScalar(2.3); pos.add(shift); at.add(shift); }
    } else {
      const az = Math.atan2(camera.position.x, camera.position.z);
      const h = homeFor(aspect);
      pos = spot(h.d, h.el, az); at = new V();
      if (camera.position.distanceTo(pos) < 0.1 && look.current.length() < 0.1) {
        camera.position.copy(pos); camera.lookAt(at); onReturned(); return;
      }
    }
    camera.position.lerp(pos, k);
    look.current.lerp(at, k);
    camera.lookAt(look.current);
  });
  return null;
}

// Hover focus: the view leans toward the world under the cursor, and a spotlight dims the rest.
function FocusRig({ hovered, enabled, worldPos, dimRef }) {
  const controls = useThree((s) => s.controls), camera = useThree((s) => s.camera), size = useThree((s) => s.size);
  const goal = useRef(new V()), p = useRef(new V());
  useFrame(() => {
    const on = enabled && hovered;
    if (controls) {
      goal.current.set(0, 0, 0);
      if (on) goal.current.copy(worldPos.current[hovered]).multiplyScalar(0.35);
      controls.target.lerp(goal.current, 0.06);
    }
    const el = dimRef.current;
    if (!el) return;
    el.dataset.on = on ? 'true' : 'false';
    if (on) {
      p.current.copy(worldPos.current[hovered]).project(camera);
      el.style.setProperty('--x', `${(p.current.x * 0.5 + 0.5) * size.width}px`);
      el.style.setProperty('--y', `${(-p.current.y * 0.5 + 0.5) * size.height}px`);
    }
  });
  return null;
}

// The creative world's label types itself out like a game dialog. Remounted each time it shows.
function Typed({ text }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setN((v) => { if (v + 1 >= text.length) clearInterval(id); return v + 1; }), 34);
    return () => clearInterval(id);
  }, [text]);
  return <>{text.slice(0, n)}<span className="world-label__cursor" aria-hidden="true">_</span></>;
}

export default function Universe({ stage, onExitRequest, onLeft }) {
  const [ready, setReady] = useState(false);
  const [hovered, setHovered] = useState(null);       // world under the cursor (space view)
  const [touring, setTouring] = useState(false);
  const [view, setView] = useState('space');          // 'space' | 'pro'
  const [returning, setReturning] = useState(false);  // flying from a world back to the overview
  const [objHover, setObjHover] = useState(null);     // object under the cursor (world view)
  const [panel, setPanel] = useState(null);           // open object panel
  const [proStyle, setProStyle] = useState('slides'); // TEMPORARY: John is comparing 'slides' and 'orbit'
  const [slide, setSlide] = useState(0);              // current slide in slide mode
  const flashRef = useRef(null), veilRef = useRef(null), backRef = useRef(null), dimRef = useRef(null);
  const closeRef = useRef(null), lastObjBtn = useRef(null);
  const labelEls = useRef({}); // world labels, positioned every frame by the scene
  const pinEls = useRef({});   // object labels on the professional world
  const worldPos = useRef({ pro: new V(), fun: new V() });
  const [{ reduce, small, touch }] = useState(() => ({
    reduce: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    small: window.innerWidth < 768,
    touch: window.matchMedia('(hover: none)').matches,
  }));

  const goSpace = () => { setPanel(null); setObjHover(null); setSlide(0); setView('space'); setReturning(true); };
  const openPanel = (key) => { setPanel(key); setObjHover(null); };

  useEffect(() => { if (ready) backRef.current?.focus(); }, [ready]);
  useEffect(() => { if (panel) closeRef.current?.focus(); }, [panel]);

  // Esc steps back one level: panel, then world, then the simple page.
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== 'Escape' || stage !== 'arrive' || document.querySelector('.lightbox')) return;
      if (panel) { setPanel(null); lastObjBtn.current?.focus(); }
      else if (view !== 'space') goSpace();
      else onExitRequest();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const select = (key) => {
    if (key === 'pro') { setHovered(null); setTouring(false); setReturning(false); setView('pro'); return; }
    toast('The creative world is still being built. Try the professional one.', { id: 'world' });
  };
  const arrived = () => { setReady(true); setTouring(true); };
  const onWorld = view !== 'space';
  const slides = view === 'pro' && proStyle === 'slides';

  return (
    <div className="universe" role="dialog" aria-modal="true" aria-label="John's universe" data-view={view} data-slides={slides || undefined}>
      <Canvas
        className="universe__canvas"
        dpr={[1, 1.75]}
        camera={{ position: [0, 0.1, 1.75], fov: 100, near: 0.05, far: 500 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        onPointerMissed={() => panel && setPanel(null)}
      >
        <color attach="background" args={['#05030A']} />
        <ambientLight intensity={0.45} />
        <pointLight position={[0, 0, 0]} intensity={90} color="#E9D5FF" />
        <directionalLight position={[10, 8, 12]} intensity={1.1} color="#FFF1E6" />
        <Stars radius={140} depth={60} count={small ? 2500 : 5000} factor={4} saturation={0.4} fade speed={0.4} />
        <Galaxy small={small} />
        <Worlds view={view} hovered={hovered} onHover={setHovered} onSelect={select} labelEls={labelEls} worldPos={worldPos} />
        {view === 'pro' && !slides && <ProWorld worldPos={worldPos} hovered={objHover} onHover={setObjHover} onSelect={openPanel} pinEls={pinEls} />}
        {slides && <SlideRings worldPos={worldPos} />}
        <Director stage={stage} reduce={reduce} flashRef={flashRef} veilRef={veilRef} onArrived={arrived} onLeft={onLeft} />
        {touring && !onWorld && stage === 'arrive' && <IntroTour worldPos={worldPos} reduce={reduce} onDone={() => setTouring(false)} />}
        {(onWorld || returning) && stage === 'arrive' && (
          <CamRig view={view} panel={panel} mode={slides ? 'slides' : 'orbit'} slide={slide} worldPos={worldPos} reduce={reduce} onReturned={() => setReturning(false)} />
        )}
        {ready && !touring && !onWorld && !returning && stage === 'arrive' && (
          <OrbitControls
            makeDefault
            enablePan={false} enableDamping dampingFactor={0.06}
            minDistance={11} maxDistance={84} maxPolarAngle={Math.PI * 0.62}
            autoRotate={!reduce && !hovered} autoRotateSpeed={0.25}
          />
        )}
        <FocusRig hovered={hovered} enabled={!touring && !onWorld && !returning} worldPos={worldPos} dimRef={dimRef} />
      </Canvas>

      <div ref={dimRef} className="universe__dim" aria-hidden="true" />
      <div className="universe__labels" aria-hidden="true">
        {WORLDS.map((w) => (
          <div key={w.key} className="world-pin" data-tag ref={(el) => { labelEls.current[w.key] = el; }}>
            <div className={`world-label world-label--${w.key}`} data-show>
              {w.key === 'fun' ? <Typed text={w.label} /> : w.label}
            </div>
          </div>
        ))}
        {view === 'pro' && !slides && PRO_OBJECTS.map((o) => (
          <div key={o.key} className="obj-pin" ref={(el) => { pinEls.current[o.key] = el; }}>
            <span className="obj-label">{o.label}</span>
          </div>
        ))}
      </div>
      <div ref={flashRef} className="universe__flash" aria-hidden="true" />
      <div ref={veilRef} className="universe__veil" aria-hidden="true" />

      <div className="universe__ui" data-ready={ready || undefined}>
        <header className="universe__bar">
          {onWorld
            ? <button type="button" className="universe__back" onClick={goSpace}><span aria-hidden="true">←</span> Back to space {!panel && <kbd>Esc</kbd>}</button>
            : <p className="universe__title">John’s universe</p>}
          {onWorld && (
            <div className="fx-pick" role="group" aria-label="Planet style (temporary)">
              {[['orbit', 1, 'Orbiting objects'], ['slides', 2, 'Slides']].map(([k, n, name]) => (
                <button key={k} type="button" aria-pressed={proStyle === k} data-on={proStyle === k || undefined} onClick={() => { setPanel(null); setObjHover(null); setProStyle(k); }}>
                  <b>{n}</b> {name}
                </button>
              ))}
            </div>
          )}
          <button ref={backRef} type="button" className="universe__back" onClick={onExitRequest} disabled={stage === 'leave'}>
            Back to simple view {!onWorld && <kbd>Esc</kbd>}
          </button>
        </header>
        <div className="universe__foot" data-hidden={panel || slides || undefined}>
          {onWorld ? (
            <>
              <p className="universe__hint">My professional side. {touch ? 'Tap' : 'Pick'} something in orbit.</p>
              <div className="universe__worlds">
                {PRO_OBJECTS.map((o) => (
                  <button
                    key={o.key}
                    type="button"
                    className="universe__world universe__obj"
                    data-active={objHover === o.key || undefined}
                    onMouseEnter={() => setObjHover(o.key)}
                    onMouseLeave={() => setObjHover(null)}
                    onFocus={() => setObjHover(o.key)}
                    onBlur={() => setObjHover(null)}
                    onClick={(e) => { lastObjBtn.current = e.currentTarget; openPanel(o.key); }}
                  >
                    {o.label}
                  </button>
                ))}
              </div>
            </>
          ) : (
            <>
              <p className="universe__hint">{touch ? 'Drag to look around. Tap a world.' : 'Drag to look around. Pick a world.'}</p>
              <div className="universe__worlds">
                {WORLDS.map((w) => (
                  <button
                    key={w.key}
                    type="button"
                    className="universe__world"
                    data-world={w.key}
                    data-active={hovered === w.key || undefined}
                    onMouseEnter={() => setHovered(w.key)}
                    onMouseLeave={() => setHovered(null)}
                    onFocus={() => setHovered(w.key)}
                    onBlur={() => setHovered(null)}
                    onClick={() => select(w.key)}
                  >
                    <i aria-hidden="true" />{w.label}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {slides && <PlanetSlides index={slide} onIndex={setSlide} />}

      {panel && (
        <aside key={panel} className="u-panel" role="region" aria-labelledby="u-panel-title">
          <button ref={closeRef} type="button" className="u-panel__close" onClick={() => { setPanel(null); lastObjBtn.current?.focus(); }} aria-label="Close panel">
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
          </button>
          <div className="u-panel__body"><PanelBody id={panel} /></div>
        </aside>
      )}
    </div>
  );
}
