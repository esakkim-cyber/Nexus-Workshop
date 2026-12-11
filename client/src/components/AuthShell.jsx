import { Waypoints, BarChart3, ShieldCheck, Users } from 'lucide-react';
import Logo from './Logo';
import AuroraBackground from './AuroraBackground';
import AmbientBackdrop from './three/AmbientBackdrop';
import SceneCanvas from './three/SceneCanvas';
import HeroScene from './three/HeroScene';

const FEATURES = [
  { icon: ShieldCheck, title: 'Role-based access', text: 'Administrators and members see only what they should.' },
  { icon: BarChart3, title: 'Live analytics', text: 'Track status, priority and completion trends in real time.' },
  { icon: Users, title: 'Team workspace', text: 'Assign, track and update work across your organization.' },
];

/** Split-screen shell used by the login and registration pages. */
export default function AuthShell({ children, title, subtitle }) {
  return (
    <div className="relative grid min-h-screen lg:grid-cols-2">
      <AuroraBackground />
      <AmbientBackdrop />

      {/* Brand panel */}
      <div className="relative z-10 hidden overflow-hidden bg-slate-900 lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div className="absolute inset-0 bg-gradient-to-br from-brand-600 via-violet-600 to-indigo-800" />
        <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-white/10 blur-3xl" />

        <div className="relative">
          <div className="inline-flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 backdrop-blur">
              <Waypoints className="h-5 w-5 text-white" strokeWidth={2.5} />
            </span>
            <span className="text-lg font-bold tracking-tight text-white">
              Nexus <span className="text-brand-200">Workspace</span>
            </span>
          </div>
        </div>

        <div className="relative max-w-md">
          <h2 className="text-3xl font-bold leading-tight text-white">
            The secure workspace for modern teams.
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-indigo-100">
            Manage projects, tasks and people from a single, secure enterprise platform built for
            scale.
          </p>

          {/* Interactive WebGL hero. Hidden on short viewports for graceful degradation. */}
          <div className="relative mt-6 hidden h-72 w-full max-w-md [@media(min-height:820px)]:block">
            <SceneCanvas className="h-full w-full" camera={{ position: [0, 0, 7.5], fov: 42 }}>
              <HeroScene />
            </SceneCanvas>
          </div>

          <div className="mt-10 space-y-5">
            {FEATURES.map((feature) => (
              <div key={feature.title} className="flex gap-3.5">
                <span className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-white/15 backdrop-blur">
                  <feature.icon className="h-5 w-5 text-white" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-white">{feature.title}</p>
                  <p className="text-sm text-indigo-100/90">{feature.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <p className="relative text-xs text-indigo-100/70">
          © {new Date().getFullYear()} Nexus Workspace · Secure Enterprise Workspace
        </p>
      </div>

      {/* Form panel */}
      <div className="relative z-10 flex flex-col justify-center px-5 py-10 sm:px-10">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <Logo />
          </div>
          <div className="glass-strong glass-sheen relative rounded-3xl p-6 sm:p-8">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">{title}</h1>
            {subtitle && <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>}
            <div className="mt-7">{children}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
