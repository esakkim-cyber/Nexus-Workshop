import { useEffect, useRef } from 'react';
import { AlertTriangle, CheckCircle2, TrendingUp, Users } from 'lucide-react';
import useReducedMotion from '../hooks/useReducedMotion';

const AVATARS = ['bg-amber-400', 'bg-emerald-400', 'bg-sky-400', 'bg-violet-400'];

/**
 * Decorative CSS-3D illustration for the auth brand panel: a stack of glass
 * "widgets" arranged at different depths that drift and respond to the pointer.
 * Purely visual (aria-hidden) and automatically static when the user prefers
 * reduced motion or is on a coarse-pointer device.
 */
export default function AuthScene3D() {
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
    <div ref={ref} className="scene-3d relative mt-10 h-[18rem] w-full max-w-sm" aria-hidden="true">
      <div className="scene-tilt relative h-full w-full">
        {/* Depth glow behind the stack */}
        <div className="absolute left-6 top-8 h-40 w-56 rounded-[2rem] bg-white/20 blur-2xl" />

        {/* Analytics widget (back layer) */}
        <div className="scene-layer absolute left-6 top-0 w-56" style={{ '--d': '22px', '--z': '-30px' }}>
          <div
            className="animate-float-slow rounded-2xl border border-white/60 bg-white/85 p-4 shadow-glass backdrop-blur-xl"
            style={{ animationDelay: '-1.5s' }}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-indigo-900/80">Completion</span>
              <TrendingUp className="h-4 w-4 text-emerald-500" />
            </div>
            <p className="mt-1 text-2xl font-bold text-indigo-950">78%</p>
            <div className="mt-3 flex items-end gap-1.5">
              {[40, 62, 48, 75, 58, 88, 70].map((h, i) => (
                <span
                  key={i}
                  className="w-3 rounded-t bg-gradient-to-t from-brand-500 to-violet-400"
                  style={{ height: `${h * 0.5}px` }}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Task widget (front layer) */}
        <div className="scene-layer absolute left-0 top-24 w-64" style={{ '--d': '40px', '--z': '50px' }}>
          <div
            className="animate-float-slow rounded-2xl border border-white/60 bg-white/85 p-4 shadow-glass backdrop-blur-xl"
            style={{ animationDelay: '0s' }}
          >
            <div className="flex items-start gap-2.5">
              <span className="flex h-8 w-8 flex-none items-center justify-center rounded-xl bg-rose-500/15 text-rose-500">
                <AlertTriangle className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-indigo-950">
                  Finalize Q3 security audit
                </p>
                <p className="mt-0.5 text-xs text-indigo-900/60">Due in 2 days</p>
              </div>
            </div>
            <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-indigo-900/10">
              <span className="block h-full w-2/3 rounded-full bg-gradient-to-r from-brand-500 to-violet-500" />
            </div>
          </div>
        </div>

        {/* Team widget (mid layer, offset right) */}
        <div className="scene-layer absolute right-2 top-36 w-48" style={{ '--d': '32px', '--z': '20px' }}>
          <div
            className="animate-float-slow rounded-2xl border border-white/60 bg-white/85 p-4 shadow-glass backdrop-blur-xl"
            style={{ animationDelay: '-0.75s' }}
          >
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-brand-600" />
              <span className="text-xs font-semibold text-indigo-950">Team workspace</span>
            </div>
            <div className="mt-3 flex items-center">
              {AVATARS.map((color, i) => (
                <span
                  key={i}
                  className={`-ml-1.5 h-7 w-7 rounded-full ring-2 ring-white ${color} ${
                    i === 0 ? 'ml-0' : ''
                  }`}
                />
              ))}
              <span className="-ml-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-indigo-900/80 text-[10px] font-bold text-white ring-2 ring-white">
                +1
              </span>
            </div>
            <p className="mt-3 flex items-center gap-1 text-xs text-emerald-600">
              <CheckCircle2 className="h-3.5 w-3.5" /> All systems operational
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
