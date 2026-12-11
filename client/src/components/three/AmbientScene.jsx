import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import useReducedMotion from '../../hooks/useReducedMotion';

const BRAND = '#6366f1';
const VIOLET = '#a855f7';
const CYAN = '#22d3ee';

/** Large, faint wireframe polyhedron that slowly tumbles behind the content. */
function WireGlobe({ animated }) {
  const mesh = useRef();

  useFrame((_, dt) => {
    if (!animated || !mesh.current) return;
    mesh.current.rotation.y += dt * 0.06;
    mesh.current.rotation.x += dt * 0.03;
  });

  return (
    <mesh ref={mesh} position={[3.2, 0.6, -2]}>
      <icosahedronGeometry args={[2.6, 1]} />
      <meshBasicMaterial color={BRAND} wireframe transparent opacity={0.16} />
    </mesh>
  );
}

/** Broad, sparse point field for gentle depth. */
function DriftField({ count = 320 }) {
  const points = useRef();

  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      arr[i * 3] = (Math.random() - 0.5) * 22;
      arr[i * 3 + 1] = (Math.random() - 0.5) * 14;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 12 - 4;
    }
    return arr;
  }, [count]);

  useFrame((state, dt) => {
    if (!points.current) return;
    if (!animated) return;
    points.current.rotation.y += dt * 0.02;
    points.current.rotation.x = THREE.MathUtils.damp(
      points.current.rotation.x,
      state.pointer.y * 0.08,
      2,
      dt
    );
  });

  return (
    <points ref={points}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.05} color="#a5b4fc" transparent opacity={0.5} sizeAttenuation />
    </points>
  );
}

/** Soft colour glows positioned in depth to complement the CSS aurora. */
function GlowSpots() {
  return (
    <>
      <mesh position={[-4.5, 2.6, -3]}>
        <sphereGeometry args={[1.4, 24, 24]} />
        <meshBasicMaterial color={VIOLET} transparent opacity={0.16} />
      </mesh>
      <mesh position={[4.6, -2.6, -3.5]}>
        <sphereGeometry args={[1.6, 24, 24]} />
        <meshBasicMaterial color={CYAN} transparent opacity={0.12} />
      </mesh>
    </>
  );
}

/**
 * Lightweight ambient 3D backdrop for the authenticated shell and auth pages.
 * Deliberately low-cost (no lights, no shadows, minimal geometry) but still
 * gives the glass surfaces genuine dimensional depth behind the blur.
 */
export default function AmbientScene() {
  const reduced = useReducedMotion();
  return (
    <>
      <WireGlobe animated={!reduced} />
      <GlowSpots />
      <DriftField />
    </>
  );
}
