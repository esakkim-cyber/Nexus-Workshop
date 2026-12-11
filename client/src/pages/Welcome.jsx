import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  Bell,
  CheckCircle2,
  Gauge,
  Globe2,
  ListChecks,
  Lock,
  ShieldCheck,
  Sparkles,
  Users,
  Waypoints,
  Zap,
} from 'lucide-react';
import Logo from '../components/Logo';
import Reveal from '../components/Reveal';
import TiltCard from '../components/TiltCard';
import AuroraBackground from '../components/AuroraBackground';
import SceneCanvas from '../components/three/SceneCanvas';
import HeroScene from '../components/three/HeroScene';

const NAV_LINKS = [
  { href: '#features', label: 'Features' },
  { href: '#workflow', label: 'Workflow' },
  { href: '#security', label: 'Security' },
];

const STATS = [
  { value: '99.9%', label: 'Uptime target' },
  { value: '<120ms', label: 'API response' },
  { value: '2 roles', label: 'Granular access' },
  { value: '24/7', label: 'Workspace sync' },
];

const FEATURES = [
  {
    icon: ListChecks,
    title: 'Task orchestration',
    text: 'Create, assign and prioritise work with statuses that mirror how your team actually operates.',
    tone: 'from-brand-500 to-violet-500',
  },
  {
    icon: BarChart3,
    title: 'Live analytics',
    text: 'Dashboards for status, priority and completion trends update the moment work moves.',
    tone: 'from-cyan-500 to-sky-500',
  },
  {
    icon: ShieldCheck,
    title: 'Role-based access',
    text: 'Administrators and members each get a precisely scoped surface — enforced on the server.',
    tone: 'from-emerald-500 to-teal-500',
  },
  {
    icon: Users,
    title: 'Team workspace',
    text: 'Invite teammates, assign ownership and watch workload distribute across the organisation.',
    tone: 'from-fuchsia-500 to-pink-500',
  },
  {
    icon: Sparkles,
    title: 'AI assistant',
    text: 'Summarise projects, draft tasks and get unstuck with a workspace-aware assistant.',
    tone: 'from-violet-500 to-indigo-500',
  },
  {
    icon: Bell,
    title: 'Smart notifications',
    text: 'Assignees hear about assignments; creators hear about completions. Never your own noise.',
    tone: 'from-amber-500 to-orange-500',
  },
];

const WORKFLOW = [
  {
    step: '01',
    title: 'Stand up your workspace',
    text: 'Spin up a secure workspace, invite your team and set roles in a couple of minutes.',
    icon: Waypoints,
  },
  {
    step: '02',
    title: 'Assign and track',
    text: 'Break work into tasks, assign owners and follow progress through live status boards.',
    icon: Gauge,
  },
  {
    step: '03',
    title: 'Ship with confidence',
    text: 'Review analytics, clear blockers and close the loop with automated completion alerts.',
    icon: Zap,
  },
];

const SECURITY = [
  'JWT sessions delivered over httpOnly, same-site cookies',
  'CORS and CSRF origin checks on every mutating request',
  'Input validated and sanitised on the server, always',
  'Least-privilege roles enforced at the API layer',
];

export default function Welcome() {
  const year = new Date().getFullYear();

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      <AuroraBackground />

      {/* ---------------------------------------------------------------- */}
      {/* Top navigation                                                    */}
      {/* ---------------------------------------------------------------- */}
      <header className="sticky top-0 z-30 border-b border-white/40 dark:border-white/10">
        <div className="glass-chrome border-b-0">
          <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
            <Logo />

            <nav className="hidden items-center gap-1 md:flex" aria-label="Sections">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-white/60 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/[0.08] dark:hover:text-white"
                >
                  {link.label}
                </a>
              ))}
            </nav>

            <div className="flex items-center gap-2">
              <Link to="/login" className="btn-ghost hidden sm:inline-flex">
                Sign in
              </Link>
              <Link to="/register" className="btn-primary">
                Get started
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* ---------------------------------------------------------------- */}
      {/* Hero                                                              */}
      {/* ---------------------------------------------------------------- */}
      <section className="relative z-10 mx-auto max-w-7xl px-4 pb-20 pt-14 sm:px-6 lg:px-8 lg:pt-20">
        <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_1fr]">
          <Reveal>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/60 bg-white/70 px-3.5 py-1.5 text-xs font-semibold text-brand-700 backdrop-blur-md dark:border-white/10 dark:bg-white/[0.06] dark:text-brand-200">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              Nexus Workspace · v1.0
            </span>

            <h1 className="mt-6 font-display text-4xl font-extrabold leading-[1.05] tracking-tight text-slate-900 dark:text-white sm:text-5xl lg:text-6xl">
              The workspace where
              <span className="text-aurora"> work comes into focus.</span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
              Nexus Workspace unifies tasks, people and analytics into a single, secure
              enterprise platform — engineered for clarity, built for scale.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link to="/register" className="btn-primary px-5 py-3 text-[15px]">
                Create your workspace
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/login" className="btn-secondary px-5 py-3 text-[15px]">
                Sign in
              </Link>
            </div>

            <div className="mt-10 grid max-w-lg grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-4">
              {STATS.map((stat, index) => (
                <Reveal key={stat.label} delay={index * 70} y={12}>
                  <p className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                    {stat.value}
                  </p>
                  <p className="mt-0.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                    {stat.label}
                  </p>
                </Reveal>
              ))}
            </div>
          </Reveal>

          {/* 3D hero canvas */}
          <Reveal delay={140} y={26} className="relative">
            <div className="relative h-[22rem] w-full sm:h-[28rem] lg:h-[34rem]">
              <SceneCanvas
                className="h-full w-full"
                camera={{ position: [0, 0, 7.5], fov: 42 }}
              >
                <HeroScene />
              </SceneCanvas>

              {/* Floating glass overlay chips */}
              <div className="pointer-events-none absolute inset-0">
                <div className="absolute left-0 top-6 animate-float-slow rounded-2xl border border-white/60 bg-white/80 px-3.5 py-2.5 shadow-glass backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/70">
                  <p className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                    Task completed
                  </p>
                  <p className="mt-0.5 text-[10px] text-slate-400">Q3 security audit</p>
                </div>

                <div
                  className="absolute bottom-8 right-0 animate-float-slow rounded-2xl border border-white/60 bg-white/80 px-3.5 py-2.5 shadow-glass backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/70"
                  style={{ animationDelay: '-2s' }}
                >
                  <p className="text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                    Completion trend
                  </p>
                  <div className="mt-2 flex items-end gap-1">
                    {[34, 52, 44, 68, 58, 82].map((h, i) => (
                      <span
                        key={i}
                        className="w-2 rounded-t bg-gradient-to-t from-brand-500 to-violet-400"
                        style={{ height: `${h * 0.4}px` }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---------------------------------------------------------------- */}
      {/* Features                                                          */}
      {/* ---------------------------------------------------------------- */}
      <section id="features" className="relative z-10 mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="eyebrow">Capabilities</p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
            Everything a modern team needs
          </h2>
          <p className="mt-4 text-base text-slate-600 dark:text-slate-300">
            A focused set of tools that work together — no bloat, no busywork, no context switching.
          </p>
        </Reveal>

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature, index) => (
            <Reveal key={feature.title} delay={index * 60} className="h-full">
              <TiltCard max={7} radius="rounded-3xl" className="h-full">
                <div className="card-interactive glass h-full rounded-3xl p-6">
                  <span
                    className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${feature.tone} text-white shadow-glow`}
                  >
                    <feature.icon className="h-6 w-6" />
                  </span>
                  <h3 className="mt-5 font-display text-lg font-semibold tracking-tight text-slate-900 dark:text-white">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {feature.text}
                  </p>
                </div>
              </TiltCard>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ---------------------------------------------------------------- */}
      {/* Workflow                                                          */}
      {/* ---------------------------------------------------------------- */}
      <section id="workflow" className="relative z-10 mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="eyebrow">How it works</p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
            From setup to shipped, in three moves
          </h2>
        </Reveal>

        <div className="relative mt-14 grid gap-5 md:grid-cols-3">
          {/* Connecting rail */}
          <div
            className="pointer-events-none absolute left-0 right-0 top-[3.25rem] hidden h-px bg-gradient-to-r from-transparent via-brand-400/50 to-transparent md:block"
            aria-hidden="true"
          />
          {WORKFLOW.map((item, index) => (
            <Reveal key={item.step} delay={index * 90} className="relative h-full">
              <div className="glass h-full rounded-3xl p-6">
                <div className="flex items-center justify-between">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/60 bg-white/70 text-brand-600 backdrop-blur-md dark:border-white/10 dark:bg-white/[0.08] dark:text-brand-300">
                    <item.icon className="h-6 w-6" />
                  </span>
                  <span className="font-display text-3xl font-bold text-slate-200 dark:text-white/10">
                    {item.step}
                  </span>
                </div>
                <h3 className="mt-5 font-display text-lg font-semibold tracking-tight text-slate-900 dark:text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {item.text}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ---------------------------------------------------------------- */}
      {/* Security                                                          */}
      {/* ---------------------------------------------------------------- */}
      <section id="security" className="relative z-10 mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="glass overflow-hidden rounded-[2rem] p-8 sm:p-12">
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <Reveal>
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-500 text-white shadow-glow">
                <Lock className="h-6 w-6" />
              </span>
              <h2 className="mt-5 font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
                Security is the default, not a setting
              </h2>
              <p className="mt-4 text-base text-slate-600 dark:text-slate-300">
                Every request is authenticated, authorised and validated — from the browser to the
                database. Your workspace data stays exactly where it belongs.
              </p>

              <ul className="mt-7 space-y-3.5">
                {SECURITY.map((point) => (
                  <li key={point} className="flex items-start gap-3">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 flex-none text-emerald-500" />
                    <span className="text-sm text-slate-700 dark:text-slate-200">{point}</span>
                  </li>
                ))}
              </ul>
            </Reveal>

            <Reveal delay={120}>
              <div className="grid gap-4 sm:grid-cols-2">
                {[
                  { icon: ShieldCheck, label: 'Role-scoped APIs', value: 'Admin · Member' },
                  { icon: Globe2, label: 'Transport', value: 'TLS encrypted' },
                  { icon: BarChart3, label: 'Auditability', value: 'Full history' },
                  { icon: Zap, label: 'Availability', value: '99.9% target' },
                ].map((tile, index) => (
                  <TiltCard key={tile.label} max={8} radius="rounded-2xl">
                    <div className="glass-strong rounded-2xl p-5">
                      <tile.icon className="h-5 w-5 text-brand-600 dark:text-brand-300" />
                      <p className="mt-4 font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                        {tile.value}
                      </p>
                      <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        {tile.label}
                      </p>
                    </div>
                  </TiltCard>
                ))}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- */}
      {/* Call to action                                                    */}
      {/* ---------------------------------------------------------------- */}
      <section className="relative z-10 mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-brand-600 via-violet-600 to-indigo-700 p-10 text-center sm:p-16">
            <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/15 blur-2xl" />
            <div className="absolute -bottom-20 -left-12 h-64 w-64 rounded-full bg-cyan-300/20 blur-3xl" />
            <div className="relative">
              <h2 className="mx-auto max-w-2xl font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Bring your team into focus today
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-sm text-indigo-100 sm:text-base">
                Create a free workspace and see how much calmer work feels when everything lives in
                one secure place.
              </p>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <Link
                  to="/register"
                  className="btn bg-white px-5 py-3 text-[15px] text-brand-700 shadow-glass hover:bg-indigo-50"
                >
                  Get started free
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/login"
                  className="btn border border-white/40 bg-white/10 px-5 py-3 text-[15px] text-white backdrop-blur-md hover:bg-white/20"
                >
                  Sign in
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* ---------------------------------------------------------------- */}
      {/* Footer                                                            */}
      {/* ---------------------------------------------------------------- */}
      <footer className="relative z-10 border-t border-white/40 dark:border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 sm:flex-row sm:px-6 lg:px-8">
          <Logo />
          <p className="text-xs text-slate-500 dark:text-slate-400">
            © {year} Nexus Workspace · Secure Enterprise Workspace
          </p>
        </div>
      </footer>
    </div>
  );
}
