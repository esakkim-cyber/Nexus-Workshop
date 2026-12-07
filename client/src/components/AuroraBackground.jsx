import { useEffect, useRef } from 'react';
import useReducedMotion from '../hooks/useReducedMotion';

/**
 * Fixed, non-interactive ambient background made of slowly drifting colour
 * fields. It sits behind all content and gives the frosted glass surfaces
 * something colourful to blur — the core of the glassmorphism look. The
 * colour fields are arranged in depth layers that drift slightly with the
 * pointer for a subtle 3D parallax (disabled for reduced motion / touch).
 */
export default function AuroraBackground() {
  const ref = useRef(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced || typeof window === 'undefined' || !window.matchMedia) return undefined;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return undefined;

    const el = ref.current;
    if (!el) return undefined;

    let frame = 0;
    const onMove = (event) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        el.style.setProperty('--px', (event.clientX / window.innerWidth - 0.5).toFixed(3));
        el.style.setProperty('--py', (event.clientY / window.innerHeight - 0.5).toFixed(3));
      });
    };

    window.addEventListener('pointermove', onMove);
    return () => {
      window.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(frame);
    };
  }, [reduced]);

  return (
    <div
      ref={ref}
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      aria-hidden="true"
    >
      {/* Base wash */}
      <div className="absolute inset-0 bg-slate-100 dark:bg-slate-950" />

      {/* Drifting colour fields (layered for parallax depth) */}
      <div className="parallax-layer absolute inset-0" style={{ '--d': '26px' }}>
        <div className="absolute -left-32 -top-40 h-[38rem] w-[38rem] animate-aurora rounded-full bg-brand-400/40 blur-3xl dark:bg-brand-600/25" />
        <div className="absolute -right-32 top-1/4 h-[34rem] w-[34rem] animate-aurora-slow rounded-full bg-fuchsia-400/30 blur-3xl dark:bg-fuchsia-600/20" />
      </div>
      <div className="parallax-layer absolute inset-0" style={{ '--d': '-18px' }}>
        <div className="absolute -bottom-48 left-1/4 h-[32rem] w-[32rem] animate-aurora rounded-full bg-cyan-300/40 blur-3xl dark:bg-cyan-500/20" />
        <div className="absolute bottom-1/4 right-1/4 h-[26rem] w-[26rem] animate-aurora-slow rounded-full bg-violet-400/25 blur-3xl dark:bg-violet-600/15" />
      </div>

      {/* Fine grid overlay for a subtle technical texture */}
      <div
        className="absolute inset-0 opacity-[0.35] dark:opacity-[0.18]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgb(100 116 139 / 0.12) 1px, transparent 1px), linear-gradient(to bottom, rgb(100 116 139 / 0.12) 1px, transparent 1px)',
          backgroundSize: '44px 44px',
          maskImage: 'radial-gradient(ellipse at 50% 0%, black 35%, transparent 80%)',
          WebkitMaskImage: 'radial-gradient(ellipse at 50% 0%, black 35%, transparent 80%)',
        }}
      />
    </div>
  );
}
