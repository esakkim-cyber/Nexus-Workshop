import { useEffect, useState } from 'react';
import SceneCanvas from './SceneCanvas';
import AmbientScene from './AmbientScene';
import useReducedMotion from '../../hooks/useReducedMotion';

/**
 * Fixed, non-interactive 3D backdrop for the app shell and auth pages.
 *
 * Mounted only on larger screens and when motion is allowed, so phones and
 * reduced-motion users fall back to the (cheaper) CSS aurora background. The
 * canvas sits behind all content and ignores pointer events.
 */
export default function AmbientBackdrop({ className = '' }) {
  const reduced = useReducedMotion();
  const [wide, setWide] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const query = window.matchMedia('(min-width: 1024px)');
    const sync = () => setWide(query.matches);
    sync();
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);

  if (reduced || !wide) return null;

  return (
    <div
      className={`pointer-events-none fixed inset-0 z-0 opacity-80 ${className}`}
      aria-hidden="true"
    >
      <SceneCanvas className="h-full w-full" camera={{ position: [0, 0, 9], fov: 52 }}>
        <AmbientScene />
      </SceneCanvas>
    </div>
  );
}
