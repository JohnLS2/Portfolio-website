/* oxlint-disable react/immutability -- React Three Fiber moves scene objects every frame by design. */
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';

// The professional world's decoration while its slides are open.
// Thin hairline orbits around the planet (like the deck's line drawings).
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
