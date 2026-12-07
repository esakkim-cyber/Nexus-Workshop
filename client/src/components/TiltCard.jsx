import usePointerTilt from '../hooks/usePointerTilt';
import useReducedMotion from '../hooks/useReducedMotion';

/**
 * Wraps content in a subtle 3D "tilt" surface: the panel rotates toward the
 * pointer and a soft glare follows the cursor. Automatically disabled on touch
 * devices and for users who prefer reduced motion, where it renders a plain,
 * static container (graceful degradation).
 */
export default function TiltCard({
  children,
  className = '',
  max = 7,
  glare = true,
  radius = 'rounded-3xl',
}) {
  const reduced = useReducedMotion();
  const { ref, onPointerMove, onPointerLeave } = usePointerTilt({ max, enabled: !reduced });

  return (
    <div
      ref={ref}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      className={`tilt-3d ${radius} ${className}`}
    >
      {children}
      {glare && <span aria-hidden="true" className="tilt-glare" />}
    </div>
  );
}
