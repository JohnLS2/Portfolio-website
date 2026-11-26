/* oxlint-disable react/immutability -- React Three Fiber moves the camera every frame by design. */
import { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Stars } from '@react-three/drei';
import { toast } from 'sonner';
import Galaxy from './Galaxy';
import Worlds from './Worlds';
import { WORLDS } from './worlds-data';

// The 3D universe. Loaded only when someone heads for it, so the simple page stays light.
// stage 'arrive': thrown out of the singularity, camera blasts backwards into the galaxy.
// stage 'leave':  camera dives back into the black hole until the screen is black, then onLeft().

const ARRIVE = 2.3, LEAVE = 1.35;            // seconds
// Resting camera. On narrow (phone) screens it sits higher and further back, so the whole
// galaxy and both worlds fit instead of just the black hole.
function homeFor(aspect) {
  if (aspect >= 0.8) return { d: 24, el: 0.55 };
  const fit = 15.5 / (Math.tan((50 / 2) * (Math.PI / 180)) * aspect); // the creative world's orbit (14) plus its size
  return { d: Math.min(80, Math.max(25, fit)), el: 0.95 };
}
const easeOut = (t) => 1 - (1 - t) ** 3;
const easeIn = (t) => t * t * t;
const lerp = (a, b, t) => a + (b - a) * t;

function place(camera, d, el, az) {
  camera.position.set(d * Math.cos(el) * Math.sin(az), d * Math.sin(el), d * Math.cos(el) * Math.cos(az));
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
  const [hovered, setHovered] = useState(null);
  const flashRef = useRef(null), veilRef = useRef(null), backRef = useRef(null);
  const labelEls = useRef({}); // world labels, positioned every frame by the scene
  const [{ reduce, small, touch }] = useState(() => ({
    reduce: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    small: window.innerWidth < 768,
    touch: window.matchMedia('(hover: none)').matches,
  }));

  useEffect(() => { if (ready) backRef.current?.focus(); }, [ready]);
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape' && stage === 'arrive') onExitRequest(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [stage, onExitRequest]);

  const select = () => toast('Landing on the worlds is the next build step. Everything is on the simple page for now.', { id: 'world' });

  return (
    <div className="universe" role="dialog" aria-modal="true" aria-label="John's universe">
      <Canvas
        className="universe__canvas"
        dpr={[1, 1.75]}
        camera={{ position: [0, 0.1, 1.75], fov: 100, near: 0.05, far: 500 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
      >
        <color attach="background" args={['#05030A']} />
        <ambientLight intensity={0.45} />
        <pointLight position={[0, 0, 0]} intensity={90} color="#E9D5FF" />
        <directionalLight position={[10, 8, 12]} intensity={1.1} color="#FFF1E6" />
        <Stars radius={140} depth={60} count={small ? 2500 : 5000} factor={4} saturation={0.4} fade speed={0.4} />
        <Galaxy small={small} />
        <Worlds hovered={hovered} onHover={setHovered} onSelect={select} labelEls={labelEls} />
        <Director stage={stage} reduce={reduce} flashRef={flashRef} veilRef={veilRef} onArrived={() => setReady(true)} onLeft={onLeft} />
        {ready && stage === 'arrive' && (
          <OrbitControls
            enablePan={false} enableDamping dampingFactor={0.06}
            minDistance={11} maxDistance={84} maxPolarAngle={Math.PI * 0.62}
            autoRotate={!reduce} autoRotateSpeed={0.25}
          />
        )}
      </Canvas>

      <div className="universe__labels" aria-hidden="true">
        {WORLDS.map((w) => {
          const show = hovered === w.key || touch;
          return (
            <div key={w.key} className="world-pin" ref={(el) => { labelEls.current[w.key] = el; }}>
              <div className={`world-label world-label--${w.key}`} data-show={show || undefined}>
                {w.key === 'fun' ? (show ? <Typed key="on" text={w.label} /> : null) : w.label}
              </div>
            </div>
          );
        })}
      </div>
      <div ref={flashRef} className="universe__flash" aria-hidden="true" />
      <div ref={veilRef} className="universe__veil" aria-hidden="true" />

      <div className="universe__ui" data-ready={ready || undefined}>
        <header className="universe__bar">
          <p className="universe__title">John’s universe</p>
          <button ref={backRef} type="button" className="universe__back" onClick={onExitRequest} disabled={stage === 'leave'}>
            Back to simple view <kbd>Esc</kbd>
          </button>
        </header>
        <div className="universe__foot">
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
                onClick={select}
              >
                <i aria-hidden="true" />{w.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
