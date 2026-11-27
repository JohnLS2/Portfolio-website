/* oxlint-disable react/immutability -- React Three Fiber moves scene objects every frame by design. */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { PRO_OBJECTS } from './worlds-data';

// The professional world, close up: four objects orbit the planet, each a door to part of the work.
// Drawn in code (no model files) so the 3D download stays small.

const V = THREE.Vector3;
const tmp = new V();

// Job ACcess: a green moon (the app's colour) with three small satellites, one per app.
function JobMoon() {
  const sats = useRef();
  useFrame((_, dt) => { sats.current.rotation.y += Math.min(dt, 0.1) * 1.1; });
  return (
    <group>
      <mesh>
        <sphereGeometry args={[0.34, 40, 40]} />
        <meshStandardMaterial color="#1FA971" emissive="#0B5E3C" emissiveIntensity={0.7} roughness={0.55} />
      </mesh>
      <group ref={sats} rotation={[0.5, 0, 0.2]}>
        {[0, 1, 2].map((i) => {
          const a = (i / 3) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.cos(a) * 0.58, 0, Math.sin(a) * 0.58]}>
              <boxGeometry args={[0.08, 0.08, 0.08]} />
              <meshStandardMaterial color="#DDFBEA" emissive="#5CCF9A" emissiveIntensity={0.9} />
            </mesh>
          );
        })}
      </group>
    </group>
  );
}

// Stack: a tiny constellation of linked stars, like the stack section on the page.
const STAR_PTS = [[-0.36, 0.12, 0], [-0.12, 0.3, 0.06], [0.14, 0.08, -0.04], [0.34, 0.26, 0.02], [0.06, -0.24, 0.05], [-0.26, -0.18, -0.03]];
const STAR_LINKS = [[0, 1], [1, 2], [2, 3], [2, 4], [4, 5], [5, 0]];
function StackCluster() {
  const g = useRef();
  const lines = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(STAR_LINKS.flatMap(([a, b]) => [...STAR_PTS[a], ...STAR_PTS[b]])), 3));
    return geo;
  }, []);
  useFrame((_, dt) => { g.current.rotation.y += Math.min(dt, 0.1) * 0.5; });
  return (
    <group ref={g}>
      <lineSegments geometry={lines}>
        <lineBasicMaterial color="#B79BFF" transparent opacity={0.75} />
      </lineSegments>
      {STAR_PTS.map((p, i) => (
        <mesh key={i} position={p}>
          <sphereGeometry args={[i === 2 ? 0.07 : 0.05, 16, 16]} />
          <meshBasicMaterial color={i === 2 ? '#FFFFFF' : '#E9DEFF'} />
        </mesh>
      ))}
    </group>
  );
}

// Journey: a comet, its tail always streaming away from the planet.
function Comet({ center }) {
  const tail = useRef(), head = useRef(), at = useRef(new V());
  useFrame(() => {
    head.current.getWorldPosition(at.current);
    at.current.multiplyScalar(2).sub(center.current); // the point straight out from the planet
    tail.current.lookAt(at.current);
  });
  return (
    <group>
      <mesh ref={head}>
        <sphereGeometry args={[0.15, 24, 24]} />
        <meshBasicMaterial color="#FFF1DC" />
      </mesh>
      <group ref={tail}>
        <mesh position={[0, 0, 0.5]} rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.15, 1, 24, 1, true]} />
          <meshBasicMaterial color="#FF8BD8" transparent opacity={0.45} side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending} />
        </mesh>
        <mesh position={[0, 0, 0.32]} rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.09, 0.64, 20, 1, true]} />
          <meshBasicMaterial color="#FFD9A8" transparent opacity={0.6} side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending} />
        </mesh>
      </group>
    </group>
  );
}

// Contact: a little satellite with solar panels and a blinking beacon.
function Satellite() {
  const g = useRef(), light = useRef(), t = useRef(0);
  useFrame((_, dt) => {
    const d = Math.min(dt, 0.1); t.current += d;
    g.current.rotation.y += d * 0.6;
    light.current.material.opacity = 0.35 + 0.65 * (Math.sin(t.current * 4) > 0.3 ? 1 : 0);
  });
  return (
    <group ref={g} rotation={[0.3, 0, 0.25]}>
      <mesh>
        <boxGeometry args={[0.18, 0.18, 0.26]} />
        <meshStandardMaterial color="#C9CFFF" metalness={0.6} roughness={0.35} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.34, 0, 0]}>
          <boxGeometry args={[0.44, 0.02, 0.16]} />
          <meshStandardMaterial color="#4F5BD6" emissive="#2B3592" emissiveIntensity={0.6} metalness={0.3} roughness={0.4} />
        </mesh>
      ))}
      <mesh position={[0, 0.17, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.1, 0.1, 20, 1, true]} />
        <meshStandardMaterial color="#ECE8F6" side={THREE.DoubleSide} />
      </mesh>
      <mesh ref={light} position={[0, 0, 0.16]}>
        <sphereGeometry args={[0.035, 12, 12]} />
        <meshBasicMaterial color="#FF8BD8" transparent />
      </mesh>
    </group>
  );
}

const SHAPES = { work: JobMoon, stack: StackCluster, journey: Comet, contact: Satellite };

// Moves one object around the planet and keeps its (plain DOM) name pinned above it.
function Orbiter({ obj, center, hovered, onHover, onSelect, pinEls }) {
  const g = useRef(), grow = useRef();
  const ang = useRef(obj.phase), speed = useRef(obj.speed);
  const camera = useThree((s) => s.camera), size = useThree((s) => s.size);
  const Shape = SHAPES[obj.key];
  useFrame((_, dt) => {
    const d = Math.min(dt, 0.1);
    speed.current += ((hovered ? obj.speed * 0.1 : obj.speed) - speed.current) * Math.min(1, d * 3);
    ang.current += speed.current * d;
    const c = center.current, R = obj.radius;
    g.current.position.set(c.x + Math.cos(ang.current) * R, c.y + Math.sin(ang.current) * R * obj.tilt, c.z + Math.sin(ang.current) * R);
    const target = hovered ? 1.35 : 1;
    grow.current.scale.setScalar(grow.current.scale.x + (target - grow.current.scale.x) * Math.min(1, d * 6));
    const el = pinEls.current[obj.key];
    if (el) {
      tmp.copy(g.current.position); tmp.y += 0.55; tmp.project(camera);
      el.style.transform = `translate(${(tmp.x * 0.5 + 0.5) * size.width}px, ${(-tmp.y * 0.5 + 0.5) * size.height}px)`;
      el.style.visibility = tmp.z < 1 ? 'visible' : 'hidden';
      el.dataset.active = hovered ? 'true' : 'false';
    }
  });
  return (
    <group ref={g}>
      <group ref={grow}><Shape center={center} /></group>
      <mesh
        onPointerOver={(e) => { e.stopPropagation(); onHover(obj.key); }}
        onPointerOut={() => onHover(null)}
        onClick={(e) => { e.stopPropagation(); onSelect(obj.key); }}
      >
        <sphereGeometry args={[0.6, 12, 12]} />
        <meshBasicMaterial colorWrite={false} depthWrite={false} />
      </mesh>
    </group>
  );
}

// Slide mode decoration: thin hairline orbits around the planet (like the deck's line drawings).
export function SlideRings({ worldPos }) {
  const g = useRef(), spin = useRef();
  useFrame((_, dt) => {
    g.current.position.copy(worldPos.current.pro);
    spin.current.rotation.z += Math.min(dt, 0.1) * 0.05;
  });
  return (
    <group ref={g}>
      <group ref={spin}>
        {[[1.55, 1.25, 0.15], [1.95, 1.05, -0.35], [2.45, 1.4, 0.55]].map(([r, tilt, turn], i) => (
          <mesh key={i} rotation={[tilt, turn, 0]}>
            <torusGeometry args={[r, 0.006, 6, 220]} />
            <meshBasicMaterial color="#E9DEFF" transparent opacity={0.32 - i * 0.07} depthWrite={false} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

export default function ProWorld({ worldPos, hovered, onHover, onSelect, pinEls }) {
  // The planet's centre, read by every orbiter each frame.
  const center = useRef(new V());
  useFrame(() => { center.current.copy(worldPos.current.pro); });
  useEffect(() => {
    document.body.style.cursor = hovered ? 'pointer' : '';
    return () => { document.body.style.cursor = ''; };
  }, [hovered]);
  return PRO_OBJECTS.map((o) => (
    <Orbiter key={o.key} obj={o} center={center} hovered={hovered === o.key} onHover={onHover} onSelect={onSelect} pinEls={pinEls} />
  ));
}
