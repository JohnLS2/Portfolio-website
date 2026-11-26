/* oxlint-disable react/immutability -- React Three Fiber moves scene objects every frame by design. */
import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Billboard } from '@react-three/drei';
import * as THREE from 'three';
import { WORLDS } from './worlds-data';

// The two worlds orbiting the black hole: the professional world (purple-blue, sleek) on the inner
// orbit and the creative world (8-bit voxel planet) further out. Orbits are set in worlds-data.js.

const V = THREE.Vector3;
const col = (h) => new THREE.Color(h);

// Soft glowing rim around a planet.
function Atmosphere({ color, radius, strength }) {
  const mat = useMemo(() => new THREE.ShaderMaterial({
    uniforms: { c: { value: col(color) }, s: { value: strength } },
    vertexShader: 'varying vec3 vN; void main(){ vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform vec3 c; uniform float s; varying vec3 vN; void main(){ float i = pow(clamp(-vN.z, 0.0, 1.0), 2.0) * s; gl_FragColor = vec4(c * i, i); }',
    side: THREE.BackSide, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false,
  }), [color, strength]);
  return <mesh material={mat}><sphereGeometry args={[radius, 48, 48]} /></mesh>;
}

// ---------- Professional world: banded, gridded, ringed ----------
function proTexture() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, '#121641'); g.addColorStop(0.5, '#2B3592'); g.addColorStop(1, '#121641');
  x.fillStyle = g; x.fillRect(0, 0, 1024, 512);
  let s = 3; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 80; i++) {
    const y = rnd() * 512, h = 2 + rnd() * 20, k = 1 + (i % 3), ph = rnd() * 6.28;
    x.fillStyle = `rgba(${(130 + rnd() * 60) | 0},${(140 + rnd() * 50) | 0},255,${0.04 + rnd() * 0.16})`;
    x.beginPath(); x.moveTo(0, y);
    for (let X = 0; X <= 1024; X += 16) x.lineTo(X, y + Math.sin((X / 1024) * Math.PI * 2 * k + ph) * 7);
    for (let X = 1024; X >= 0; X -= 16) x.lineTo(X, y + h + Math.sin((X / 1024) * Math.PI * 2 * k + ph + 1) * 7);
    x.fill();
  }
  x.strokeStyle = 'rgba(215,220,255,0.08)'; x.lineWidth = 1;
  for (let X = 0; X < 1024; X += 32) { x.beginPath(); x.moveTo(X, 0); x.lineTo(X, 512); x.stroke(); }
  for (let Y = 0; Y < 512; Y += 32) { x.beginPath(); x.moveTo(0, Y); x.lineTo(1024, Y); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

function ProPlanet() {
  const map = useMemo(() => proTexture(), []);
  const spin = useRef();
  useFrame((_, dt) => { spin.current.rotation.y += Math.min(dt, 0.1) * 0.22; });
  return (
    <group>
      <mesh ref={spin}>
        <sphereGeometry args={[0.95, 64, 64]} />
        <meshStandardMaterial map={map} roughness={0.5} metalness={0.15} emissive="#1A1F66" emissiveIntensity={0.6} />
      </mesh>
      <Atmosphere color="#8C9BFF" radius={1.16} strength={1.5} />
      <group rotation={[1.18, 0, 0.32]}>
        <mesh><ringGeometry args={[1.28, 1.74, 128]} /><meshBasicMaterial color="#C9CFFF" transparent opacity={0.2} side={THREE.DoubleSide} depthWrite={false} /></mesh>
        <mesh><ringGeometry args={[1.84, 1.88, 128]} /><meshBasicMaterial color="#DDE2FF" transparent opacity={0.5} side={THREE.DoubleSide} depthWrite={false} /></mesh>
      </group>
    </group>
  );
}

// ---------- Creative world: a tiny 8-bit voxel planet ----------
function noise3(x, y, z) {
  return Math.sin(x * 3.1 + 1.7) * Math.sin(y * 2.7 + 0.3) * Math.sin(z * 3.3 + 2.2)
    + 0.5 * Math.sin(x * 5.3 + y * 4.1 + 0.9) * Math.sin(z * 6.1 + 1.1)
    + 0.25 * Math.sin(x * 9.7 - z * 8.3 + y * 7.1);
}

function voxelMesh(list, size) {
  const m = new THREE.InstancedMesh(new THREE.BoxGeometry(size, size, size), new THREE.MeshLambertMaterial(), list.length);
  const M = new THREE.Matrix4(), one = new V(1, 1, 1), q0 = new THREE.Quaternion();
  list.forEach((v, i) => { M.compose(v.p, v.q || q0, one); m.setMatrixAt(i, M); m.setColorAt(i, v.c); });
  m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true;
  return m;
}

function buildVoxelWorld() {
  const S = 0.2, list = []; let poleTop = 0;
  let s = 5; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const topAt = (n) => { const h = noise3(n.x, n.y, n.z) * 0.6; const land = h > -0.08; return { land, top: 6.4 + (land ? 0.7 + h * 2.2 : 0) }; };
  for (let i = -10; i <= 10; i++) for (let j = -10; j <= 10; j++) for (let k = -10; k <= 10; k++) {
    const p = new V(i, j, k), d = p.length(); if (d < 0.1) continue;
    const n = p.clone().divideScalar(d); const { land, top } = topAt(n);
    if (d > top || d < top - 1.8) continue;
    let c;
    if (Math.abs(n.y) > 0.88) c = '#F4F7FF';
    else if (!land) c = d > top - 0.9 ? '#3D8BFF' : '#2A5FD0';
    else {
      const e = top - 6.4;
      if (d < top - 1.0) c = '#8A5A2B';
      else if (e < 0.95) c = '#F2D38A';
      else if (e < 1.6) c = '#5CCF5A';
      else if (e < 2.0) c = '#3EA24A';
      else c = '#9AA0AB';
    }
    if (i === 0 && k === 0 && j > poleTop) poleTop = j;
    list.push({ p: p.multiplyScalar(S), c: col(c) });
  }
  const up = new V(0, 1, 0); let trees = 0;
  for (let tries = 0; tries < 400 && trees < 11; tries++) {
    const n = new V(rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1).normalize();
    if (Math.abs(n.y) > 0.8) continue;
    const t = topAt(n); const e = t.top - 6.4; if (!t.land || e < 0.95 || e > 1.6) continue;
    const q = new THREE.Quaternion().setFromUnitVectors(up, n); const base = n.clone().multiplyScalar(t.top * S);
    const put = (x, y, z, c) => list.push({ p: base.clone().add(new V(x * S, (y + 0.5) * S, z * S).applyQuaternion(q)), c: col(c), q });
    put(0, 0, 0, '#7A4A22'); put(0, 1, 0, '#7A4A22');
    for (let x = -1; x <= 1; x++) for (let z = -1; z <= 1; z++) { put(x, 2, z, '#2F8F3A'); if (Math.abs(x) + Math.abs(z) < 2) put(x, 3, z, '#46B04F'); }
    put(0, 4, 0, '#5CCF5A'); trees++;
  }
  // A tiny pixel John standing on the north pole.
  const P = 0.06, guy = [], baseY = (poleTop + 0.5) * S;
  const row = (y, xs, c) => xs.forEach((x) => { for (let z = 0; z < 2; z++) guy.push({ p: new V(x * P, baseY + (y + 0.5) * P, (z - 0.5) * P), c: col(c) }); });
  row(0, [-1, 1], '#2B3A67'); row(1, [-1, 1], '#2B3A67');
  row(2, [-1, 0, 1], '#FF5D8F'); row(3, [-2, -1, 0, 1, 2], '#FF5D8F'); row(4, [-1, 0, 1], '#FF5D8F');
  row(5, [-1, 0, 1], '#FFCF9E'); row(6, [-1, 0, 1], '#FFCF9E'); row(7, [-1, 0, 1], '#2A1A12');
  const clouds = [];
  for (let i = 0; i < 6; i++) {
    const n = new V(Math.cos(i * 1.05), (rnd() - 0.5), Math.sin(i * 1.05)).normalize();
    const q = new THREE.Quaternion().setFromUnitVectors(up, n); const base = n.clone().multiplyScalar(2.08);
    [[0, 0, 0], [1, 0, 0], [-1, 0, 0], [0, 0, 1], [1, 0, 1], [0, 1, 0], [2, 0, 0]].slice(0, 4 + (i % 4)).forEach(([x, y, z]) =>
      clouds.push({ p: base.clone().add(new V(x * 0.17, y * 0.17, z * 0.17).applyQuaternion(q)), c: col('#FFFFFF'), q }));
  }
  return { ground: voxelMesh(list, S), guy: voxelMesh(guy, P), clouds: voxelMesh(clouds, 0.17) };
}

function FunPlanet() {
  const parts = useMemo(() => buildVoxelWorld(), []);
  const spin = useRef(), sky = useRef();
  useFrame((_, dt) => {
    const d = Math.min(dt, 0.1);
    spin.current.rotation.y += d * 0.18;
    sky.current.rotation.y += d * 0.3;
  });
  return (
    <group scale={0.6}>
      <group ref={spin}><primitive object={parts.ground} /><primitive object={parts.guy} /></group>
      <group ref={sky}><primitive object={parts.clouds} /></group>
      <Atmosphere color="#FF8FB0" radius={2.3} strength={1.05} />
    </group>
  );
}

// ---------- Emphasis helpers (TEMPORARY options while John picks: see fx in Universe.jsx) ----------
// fx.close pulls the orbits in; fx.big grows the planets. They combine.
export const ORBIT_K = (fx) => (fx.close ? 0.82 : 1);
export const SIZE_K = (fx) => (fx.big ? 1.6 : 1);

function OrbitPath({ world, fx }) {
  const R = world.orbit * ORBIT_K(fx);
  return (
    <group rotation={[-Math.atan(world.tilt), 0, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[R - 0.025, R + 0.025, 256]} />
        <meshBasicMaterial color="#B79BFF" transparent opacity={0.11} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
    </group>
  );
}

function haloTexture(hex) {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const x = c.getContext('2d'); const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  const col3 = new THREE.Color(hex); const rgb = `${(col3.r * 255) | 0},${(col3.g * 255) | 0},${(col3.b * 255) | 0}`;
  g.addColorStop(0, `rgba(${rgb},0.9)`); g.addColorStop(0.4, `rgba(${rgb},0.3)`); g.addColorStop(1, `rgba(${rgb},0)`);
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// A soft halo plus a ring that pulses outward, like a signal.
function Beacon({ color, radius, phase = 0 }) {
  const halo = useMemo(() => haloTexture(color), [color]);
  const ring = useRef(), ringMat = useRef(), t = useRef(phase);
  useFrame((_, dt) => {
    t.current = (t.current + Math.min(dt, 0.1) / 2.4) % 1;
    ring.current.scale.setScalar(0.85 + t.current * 0.75);
    ringMat.current.opacity = 0.7 * (1 - t.current);
  });
  return (
    <Billboard>
      <sprite scale={[radius * 4.2, radius * 4.2, 1]}>
        <spriteMaterial map={halo} transparent depthWrite={false} blending={THREE.AdditiveBlending} opacity={0.55} />
      </sprite>
      <mesh ref={ring}>
        <ringGeometry args={[radius * 1.05, radius * 1.11, 96]} />
        <meshBasicMaterial ref={ringMat} color={color} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
    </Billboard>
  );
}

// A short fading trail of sparks along the orbit, behind the world.
const TRAIL = 40;
function Trail({ world, fx, ang, color }) {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(TRAIL * 3), 3));
    const c = new Float32Array(TRAIL * 3); const base = new THREE.Color(color);
    for (let i = 0; i < TRAIL; i++) { const f = (1 - i / TRAIL) ** 1.6; c.set([base.r * f, base.g * f, base.b * f], i * 3); }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3));
    return g;
  }, [color]);
  useFrame(() => {
    const R = world.orbit * ORBIT_K(fx), a = geo.attributes.position;
    for (let i = 0; i < TRAIL; i++) {
      const t = ang.current + i * 0.022; // orbits run toward smaller angles, so behind is larger
      a.setXYZ(i, Math.cos(t) * R, Math.sin(t) * R * world.tilt, Math.sin(t) * R);
    }
    a.needsUpdate = true;
  });
  return (
    <points geometry={geo} frustumCulled={false}>
      <pointsMaterial size={0.32} sizeAttenuation vertexColors transparent depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  );
}

// ---------- Orbiting ----------
const tmp = new THREE.Vector3();
const GLOW = { pro: '#8C9BFF', fun: '#FF8FB0' };

// Moves one world along its orbit, shares its position, and keeps its (plain DOM) label pinned above it.
function OrbitingWorld({ world, fx, hovered, labelEls, worldPos, onHover, onSelect, children }) {
  const pos = useRef(), grow = useRef();
  const ang = useRef(world.phase), speed = useRef(world.speed);
  const camera = useThree((s) => s.camera), size = useThree((s) => s.size);
  const sk = SIZE_K(fx);
  useFrame((_, dt) => {
    const d = Math.min(dt, 0.1);
    speed.current += ((hovered ? world.speed * 0.12 : world.speed) - speed.current) * Math.min(1, d * 3); // slow down under the cursor
    ang.current -= speed.current * d;
    const R = world.orbit * ORBIT_K(fx);
    pos.current.position.set(Math.cos(ang.current) * R, Math.sin(ang.current) * R * world.tilt, Math.sin(ang.current) * R);
    worldPos.current[world.key].copy(pos.current.position);
    const target = sk * (hovered ? (fx.focus ? 1.32 : 1.18) : 1);
    grow.current.scale.setScalar(grow.current.scale.x + (target - grow.current.scale.x) * Math.min(1, d * 6));
    const el = labelEls.current[world.key];
    if (el) {
      tmp.copy(pos.current.position); tmp.y += world.labelY * sk; tmp.project(camera);
      // Keep the label on screen even when its world is near the edge.
      const half = (el.firstElementChild?.offsetWidth || 0) / 2 + 10;
      const x = Math.min(size.width - half, Math.max(half, (tmp.x * 0.5 + 0.5) * size.width));
      el.style.transform = `translate(${x}px, ${(-tmp.y * 0.5 + 0.5) * size.height}px)`;
      el.style.visibility = tmp.z < 1 ? 'visible' : 'hidden';
    }
  });
  return (
    <>
      {fx.trails && <Trail world={world} fx={fx} ang={ang} color={GLOW[world.key]} />}
      <group ref={pos}>
        <group ref={grow}>{children}</group>
        {fx.beacon && <Beacon color={GLOW[world.key]} radius={1.2 * sk} phase={world.key === 'fun' ? 0.5 : 0} />}
        <mesh
          scale={sk}
          onPointerOver={(e) => { e.stopPropagation(); onHover(world.key); }}
          onPointerOut={() => onHover(null)}
          onClick={(e) => { e.stopPropagation(); onSelect(world.key); }}
        >
          <sphereGeometry args={[world.hit, 16, 16]} />
          <meshBasicMaterial colorWrite={false} depthWrite={false} />
        </mesh>
      </group>
    </>
  );
}

export default function Worlds({ hovered, onHover, onSelect, labelEls, worldPos, fx }) {
  useEffect(() => {
    document.body.style.cursor = hovered ? 'pointer' : '';
    return () => { document.body.style.cursor = ''; };
  }, [hovered]);
  const common = { fx, labelEls, worldPos, onHover, onSelect };
  return (
    <>
      {WORLDS.map((w) => <OrbitPath key={w.key + fx.close} world={w} fx={fx} />)}
      <OrbitingWorld world={WORLDS[0]} hovered={hovered === 'pro'} {...common}>
        <ProPlanet />
      </OrbitingWorld>
      <OrbitingWorld world={WORLDS[1]} hovered={hovered === 'fun'} {...common}>
        <FunPlanet />
      </OrbitingWorld>
    </>
  );
}
