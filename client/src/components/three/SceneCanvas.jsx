import { Suspense, useEffect } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import useReducedMotion from '../../hooks/useReducedMotion';

/**
 * Resizes the WebGL renderer the first time the canvas becomes visible.
 * Keeps the scene crisp without a continuous resize observer.
 */
function ResponsiveSetup({ onReady }) {
  const { gl, camera } = useThree();

  useEffect(() => {
    const parent = gl.domElement.parentElement;
    if (!parent) return undefined;

    const sync = () => {
      const width = parent.clientWidth;
      const height = parent.clientHeight;
      if (!width || !height) return;
      gl.setSize(width, height, false);
      if (camera.isPerspectiveCamera) {
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
      }
    };

    sync();
    onReady?.();

    const observer = new ResizeObserver(sync);
    observer.observe(parent);
    return () => observer.disconnect();
  }, [gl, camera, onReady]);

  return null;
}

/**
 * Shared WebGL wrapper used by every 3D scene in the app.
 *
 * - Clamps device pixel ratio so high-DPI screens stay performant.
 * - Renders a single static frame (`frameloop="demand"`) when the user prefers
 *   reduced motion, so the scene is still present without any animation.
 * - The canvas is transparent so the ambient CSS gradients show through.
 */
export default function SceneCanvas({
  children,
  className = '',
  camera = { position: [0, 0, 6], fov: 45 },
  dpr = [1, 1.8],
  onReady,
  ...rest
}) {
  const reduced = useReducedMotion();

  return (
    <Canvas
      className={className}
      style={{ background: 'transparent' }}
      dpr={dpr}
      frameloop={reduced ? 'demand' : 'always'}
      camera={camera}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
        preserveDrawingBuffer: false,
      }}
      {...rest}
    >
      <ResponsiveSetup onReady={onReady} />
      <Suspense fallback={null}>{children}</Suspense>
    </Canvas>
  );
}
