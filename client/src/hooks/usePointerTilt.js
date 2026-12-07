import { useCallback, useEffect, useRef } from 'react';

/**
 * Pointer-driven 3D tilt for a container element.
 *
 * Writes CSS custom properties on the element (`--rx`, `--ry`, `--mx`, `--my`)
 * which the `.tilt-3d` styles consume. All updates run inside a single
 * requestAnimationFrame callback, and touch pointers are ignored, so the
 * effect stays smooth and does not fight scrolling on mobile.
 *
 * @param {object}  options
 * @param {number}  options.max      Maximum tilt in degrees on each axis.
 * @param {boolean} options.enabled  Master switch (e.g. disabled for reduced motion).
 */
export default function usePointerTilt({ max = 8, enabled = true } = {}) {
  const ref = useRef(null);
  const frame = useRef(0);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const onPointerMove = useCallback(
    (event) => {
      const el = ref.current;
      if (!el || !enabled || event.pointerType === 'touch') return;

      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const px = (event.clientX - rect.left) / rect.width;
      const py = (event.clientY - rect.top) / rect.height;

      cancelAnimationFrame(frame.current);
      frame.current = requestAnimationFrame(() => {
        el.style.setProperty('--ry', `${(px - 0.5) * max * 2}deg`);
        el.style.setProperty('--rx', `${(0.5 - py) * max * 2}deg`);
        el.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
        el.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
      });
    },
    [enabled, max]
  );

  const onPointerLeave = useCallback(() => {
    const el = ref.current;
    cancelAnimationFrame(frame.current);
    if (!el) return;
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
  }, []);

  return { ref, onPointerMove, onPointerLeave };
}
