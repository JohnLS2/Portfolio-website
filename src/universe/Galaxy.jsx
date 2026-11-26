/* oxlint-disable react/immutability -- shader uniforms advance every frame by design (React Three Fiber). */
import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Billboard } from '@react-three/drei';
import * as THREE from 'three';

// The 3D version of the hero's pixel galaxy: two spiral arms of glowing, twinkling particles
// circling a black hole with a hot accretion disk, crowding brightest around the core.
// Same purple palette as the 2D card.

// Particles circling the core. Inner ones orbit faster, so the arms slowly wind.
const ARM_COLORS = ['#FFF4FF', '#F0C6FF', '#C68CFF', '#B79BFF', '#8466E6', '#4F3BA3', '#2A1F5C'];
function buildCircling(count) {
  const r1 = ((s) => () => ((s = (s * 16807) % 2147483647) / 2147483647))(11);
  const g1 = () => (r1() + r1() + r1() - 1.5) / 1.5;
  const radius = new Float32Array(count), angle = new Float32Array(count), height = new Float32Array(count);
  const color = new Float32Array(count * 3), size = new Float32Array(count), twinkle = new Float32Array(count);
  const c = new THREE.Color();
  for (let i = 0; i < count; i++) {
    const r = 2.1 + Math.pow(r1(), 1.7) * 27;
    const spread = 0.18 + 0.5 * r1() ** 2;
    angle[i] = (i % 2) * Math.PI + Math.log(r) * 2.3 + g1() * spread * (1 + 6 / r);
    radius[i] = r;
    height[i] = g1() * (0.06 + 0.9 * Math.exp(-r / 4));
    const t = Math.min(1, (r - 2) / 24 + g1() * 0.12);
    c.set(ARM_COLORS[Math.max(0, Math.min(ARM_COLORS.length - 1, Math.round(t * (ARM_COLORS.length - 1))))]);
    color.set([c.r, c.g, c.b], i * 3);
    size[i] = 0.6 + r1() * r1() * 2.6;
    twinkle[i] = (i * 0.618) % 1;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3), 3));
  g.setAttribute('aRadius', new THREE.BufferAttribute(radius, 1));
  g.setAttribute('aAngle', new THREE.BufferAttribute(angle, 1));
  g.setAttribute('aHeight', new THREE.BufferAttribute(height, 1));
  g.setAttribute('aColor', new THREE.BufferAttribute(color, 3));
  g.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
  g.setAttribute('aTwinkle', new THREE.BufferAttribute(twinkle, 1));
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 32);
  return g;
}
const circlingVertex = /* glsl */ `
  uniform float uTime; uniform float uPixelRatio;
  attribute float aRadius, aAngle, aHeight, aSize, aTwinkle; attribute vec3 aColor;
  varying vec3 vColor; varying float vFade;
  void main() {
    float a = aAngle - uTime * 0.55 / sqrt(aRadius);
    vec4 mv = modelViewMatrix * vec4(cos(a) * aRadius, aHeight, sin(a) * aRadius, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = aSize * uPixelRatio * (34.0 / -mv.z);
    vColor = aColor;
    float shimmer = 0.72 + 0.28 * sin(uTime * (1.2 + aTwinkle * 2.6) + aTwinkle * 40.0); // gentle twinkle
    vFade = smoothstep(0.8, 3.0, -mv.z) * shimmer; // and no blobs right at the lens
  }`;
const circlingFragment = /* glsl */ `
  varying vec3 vColor; varying float vFade;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d);
    gl_FragColor = vec4(vColor, a * a * 0.9 * vFade);
  }`;
function Circling({ count }) {
  const dpr = useThree((s) => s.viewport.dpr);
  const geo = useMemo(() => buildCircling(count), [count]);
  const mat = useMemo(() => new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uPixelRatio: { value: dpr } },
    vertexShader: circlingVertex, fragmentShader: circlingFragment,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  }), [dpr]);
  useFrame((_, dt) => { mat.uniforms.uTime.value += Math.min(dt, 0.1); });
  return <points geometry={geo} material={mat} frustumCulled={false} />;
}

// Accretion disk: white-hot at the inner edge, cooling to violet, with swirling streaks.
const diskVertex = /* glsl */ `varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const diskFragment = /* glsl */ `
  uniform float uTime, uInner, uOuter, uGain; varying vec2 vP;
  void main() {
    float r = length(vP); float t = clamp((r - uInner) / (uOuter - uInner), 0.0, 1.0);
    float a = atan(vP.y, vP.x);
    float swirl = 0.5 + 0.5 * sin(a * 3.0 - log(r) * 7.0 + uTime * 2.4);
    float grain = 0.5 + 0.5 * sin(a * 11.0 + log(r) * 19.0 - uTime * 3.1);
    vec3 hot = vec3(1.0, 0.96, 1.0), mid = vec3(0.95, 0.58, 1.0), cool = vec3(0.42, 0.24, 0.92);
    vec3 col = mix(hot, mid, smoothstep(0.0, 0.3, t));
    col = mix(col, cool, smoothstep(0.3, 1.0, t));
    float alpha = pow(1.0 - t, 1.7) * (0.5 + 0.35 * swirl + 0.15 * grain) * smoothstep(0.0, 0.05, t);
    gl_FragColor = vec4(col * uGain, alpha);
  }`;

// The lensed halo: light from behind the hole, bent around it, always facing the viewer.
const haloFragment = /* glsl */ `
  uniform float uTime; varying vec2 vP;
  void main() {
    float r = length(vP); float a = atan(vP.y, vP.x);
    float photon = exp(-pow((r - 1.3) / 0.05, 2.0));
    float lensed = exp(-pow((r - 1.62) / 0.3, 2.0)) * (0.55 + 0.25 * sin(a * 2.0 + uTime * 0.8));
    vec3 col = mix(vec3(0.82, 0.62, 1.0), vec3(1.0, 0.95, 1.0), photon);
    gl_FragColor = vec4(col * 1.6, photon * 0.95 + lensed * 0.5);
  }`;

function glowTexture(inner, outer) {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const x = c.getContext('2d'); const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, inner); g.addColorStop(1, outer);
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function BlackHole() {
  const disk = useMemo(() => new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uInner: { value: 1.45 }, uOuter: { value: 5.4 }, uGain: { value: 1.7 } },
    vertexShader: diskVertex, fragmentShader: diskFragment,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  }), []);
  const halo = useMemo(() => new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 } }, vertexShader: diskVertex, fragmentShader: haloFragment,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  }), []);
  const glow = useMemo(() => glowTexture('rgba(185,140,255,0.55)', 'rgba(60,20,120,0)'), []);
  const spin = useRef();
  useFrame((_, dt) => {
    const d = Math.min(dt, 0.1);
    disk.uniforms.uTime.value += d; halo.uniforms.uTime.value += d;
    if (spin.current) spin.current.rotation.z -= d * 0.25;
  });
  return (
    <group>
      <sprite scale={[16, 16, 1]}>
        <spriteMaterial map={glow} transparent depthWrite={false} blending={THREE.AdditiveBlending} opacity={0.55} />
      </sprite>
      <group rotation={[-Math.PI / 2 + 0.12, 0, 0]}>
        <group ref={spin}>
          <mesh material={disk}><ringGeometry args={[1.45, 5.4, 160, 6]} /></mesh>
        </group>
      </group>
      <Billboard>
        <mesh material={halo}><ringGeometry args={[1.18, 2.4, 128, 4]} /></mesh>
      </Billboard>
      {/* The event horizon: pure black, hides whatever is behind it. */}
      <mesh><sphereGeometry args={[1.2, 48, 48]} /><meshBasicMaterial color="#000000" /></mesh>
    </group>
  );
}

// Faint nebula clouds far behind the galaxy, so deep space has some depth and colour.
function Nebula() {
  const clouds = useMemo(() => [
    { map: glowTexture('rgba(106,63,209,0.5)', 'rgba(20,8,48,0)'), pos: [-38, 14, -70], s: 90, o: 0.35 },
    { map: glowTexture('rgba(79,91,214,0.45)', 'rgba(10,12,48,0)'), pos: [44, -10, -80], s: 100, o: 0.3 },
    { map: glowTexture('rgba(255,139,216,0.35)', 'rgba(48,8,32,0)'), pos: [10, 30, -95], s: 80, o: 0.18 },
  ], []);
  return clouds.map((c, i) => (
    <sprite key={i} position={c.pos} scale={[c.s, c.s, 1]}>
      <spriteMaterial map={c.map} transparent depthWrite={false} blending={THREE.AdditiveBlending} opacity={c.o} />
    </sprite>
  ));
}

export default function Galaxy({ small }) {
  return (
    <>
      <Nebula />
      <group rotation={[0, 0, 0.06]}>
        <Circling count={small ? 9000 : 22000} />
        <BlackHole />
      </group>
    </>
  );
}
