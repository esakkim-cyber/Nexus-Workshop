import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, MeshDistortMaterial } from '@react-three/drei';
import * as THREE from 'three';
import useReducedMotion from '../../hooks/useReducedMotion';

const BRAND = '#6366f1';
const VIOLET = '#8b5cf6';
const CYAN = '#22d3ee';
const EMERALD = '#34d399';

/** Slowly spinning, softly distorted core orb — the centre of the "nexus". */
function CoreOrb({ animated }) {
  const mesh = useRef();

  useFrame((_, dt) => {
    if (animated && mesh.current) mesh.current.rotation.y += dt * 0.18;
  });

  return (
    <Float speed={1.3} rotationIntensity={0.55} floatIntensity={0.85} floatingRange={[-0.12, 0.12]}>
      <mesh ref={mesh} castShadow>
        <icosahedronGeometry args={[1.2, 8]} />
        <MeshDistortMaterial
          color={BRAND}
          emissive={VIOLET}
          emissiveIntensity={0.45}
          roughness={0.12}
          metalness={0.7}
          distort={0.34}
          speed={1.4}
        />
      </mesh>
    </Float>
  );
}

/** Thin orbiting halo rings around the core. */
function OrbitRings({ animated }) {
  const group = useRef();

  useFrame((_, dt) => {
    if (!animated || !group.current) return;
    group.current.rotation.z += dt * 0.12;
    group.current.rotation.x += dt * 0.05;
  });

  return (
    <group ref={group}>
      <mesh rotation={[Math.PI / 2.6, 0, 0]}>
        <torusGeometry args={[2.35, 0.012, 16, 140]} />
        <meshBasicMaterial color={CYAN} transparent opacity={0.5} />
      </mesh>
      <mesh rotation={[Math.PI / 1.7, Math.PI / 3, 0]}>
        <torusGeometry args={[3.05, 0.01, 16, 160]} />
        <meshBasicMaterial color={VIOLET} transparent opacity={0.35} />
      </mesh>
    </group>
  );
}

/** A sphere of glowing nodes wired back to the core — a live workspace graph. */
function NodeNetwork({ count = 18, radius = 3, animated }) {
  const group = useRef();

  const { nodes, linePositions } = useMemo(() => {
    const golden = Math.PI * (3 - Math.sqrt(5));
    const pts = [];
    for (let i = 0; i < count; i += 1) {
      const y = 1 - (i / (count - 1)) * 2;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = golden * i;
      pts.push(
        new THREE.Vector3(Math.cos(theta) * r, y, Math.sin(theta) * r).multiplyScalar(radius)
      );
    }
    const lineData = [];
    pts.forEach((p) => {
      lineData.push(0, 0, 0, p.x, p.y, p.z);
    });
    return { nodes: pts, linePositions: new Float32Array(lineData) };
  }, [count, radius]);

  useFrame((_, dt) => {
    if (animated && group.current) group.current.rotation.y += dt * 0.08;
  });

  return (
    <group ref={group}>
      <lineSegments>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[linePositions, 3]} />
        </bufferGeometry>
        <lineBasicMaterial color={BRAND} transparent opacity={0.35} />
      </lineSegments>

      {nodes.map((p, i) => (
        <Float key={i} speed={1 + (i % 4) * 0.35} floatIntensity={0.5} rotationIntensity={0}>
          <mesh position={p}>
            <sphereGeometry args={[0.06 + (i % 3) * 0.018, 16, 16]} />
            <meshBasicMaterial color={i % 3 === 0 ? CYAN : i % 3 === 1 ? VIOLET : BRAND} />
          </mesh>
        </Float>
      ))}
    </group>
  );
}

/** Drifting glass shards floating around the composition for depth. */
function FloatingShards({ animated }) {
  const shards = useMemo(() => {
    const palette = [BRAND, VIOLET, CYAN, EMERALD];
    return Array.from({ length: 9 }).map((_, i) => ({
      position: [
        (Math.random() - 0.5) * 9,
        (Math.random() - 0.5) * 6,
        (Math.random() - 0.5) * 4 - 1,
      ],
      rotation: [Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI],
      scale: 0.1 + Math.random() * 0.18,
      color: palette[i % palette.length],
    }));
  }, []);

  const group = useRef();
  useFrame((_, dt) => {
    if (animated && group.current) group.current.rotation.y -= dt * 0.03;
  });

  return (
    <group ref={group}>
      {shards.map((s, i) => (
        <Float key={i} speed={1.5} floatIntensity={1.1} rotationIntensity={0.8}>
          <mesh position={s.position} rotation={s.rotation} scale={s.scale}>
            <octahedronGeometry args={[1, 0]} />
            <meshStandardMaterial
              color={s.color}
              emissive={s.color}
              emissiveIntensity={0.5}
              roughness={0.2}
              metalness={0.3}
              transparent
              opacity={0.85}
            />
          </mesh>
        </Float>
      ))}
    </group>
  );
}

/** Deep starfield for parallax depth. */
function Starfield({ count = 700 }) {
  const points = useRef();

  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      const r = 6 + Math.random() * 10;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      arr[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      arr[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      arr[i * 3 + 2] = r * Math.cos(phi);
    }
    return arr;
  }, [count]);

  useFrame((_, dt) => {
    if (points.current) points.current.rotation.y += dt * 0.015;
  });

  return (
    <points ref={points}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.045} color="#c7d2fe" transparent opacity={0.75} sizeAttenuation />
    </points>
  );
}

/** Pointer-parallax camera rig: the whole scene leans toward the cursor. */
function Rig({ children, animated }) {
  const group = useRef();

  useFrame((state, dt) => {
    if (!animated || !group.current) return;
    const { x, y } = state.pointer;
    group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, x * 0.4, 2.5, dt);
    group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, -y * 0.28, 2.5, dt);
  });

  return <group ref={group}>{children}</group>;
}

/**
 * The signature hero scene: a glowing distorted core wired to a sphere of
 * orbiting nodes, wrapped in drifting glass shards and a starfield. Reacts to
 * the pointer and freezes into a still frame for reduced-motion users.
 */
export default function HeroScene() {
  const reduced = useReducedMotion();
  const animated = !reduced;

  return (
    <>
      <ambientLight intensity={0.7} />
      <pointLight position={[5, 5, 5]} intensity={45} color={BRAND} distance={30} />
      <pointLight position={[-6, -3, -4]} intensity={30} color={VIOLET} distance={30} />
      <pointLight position={[0, -5, 3]} intensity={18} color={CYAN} distance={30} />

      <Rig animated={animated}>
        <group rotation={[0.15, -0.35, 0]}>
          <CoreOrb animated={animated} />
          <OrbitRings animated={animated} />
          <NodeNetwork animated={animated} />
          <FloatingShards animated={animated} />
        </group>
      </Rig>

      <Starfield />
    </>
  );
}
