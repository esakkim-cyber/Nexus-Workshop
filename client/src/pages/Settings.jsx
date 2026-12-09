import { Link } from 'react-router-dom';
import { BellRing, Info, Moon, Palette, ShieldCheck, Sun, UserCog } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import Reveal from '../components/Reveal';
import { useAuth } from '../hooks/useAuth';
import { useTheme } from '../hooks/useTheme';
import { useNotifications } from '../hooks/useNotifications';

export default function Settings() {
  const { user, isAdmin } = useAuth();
  const { isDark, setTheme } = useTheme();
  const { alertsEnabled, setAlertsEnabled } = useNotifications();

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Preferences"
        title="Settings"
        subtitle="Personalise your workspace and review your account preferences."
      />

      <Reveal className="card p-6">
        <div className="flex items-center gap-2">
          <Palette className="h-5 w-5 text-brand-600 dark:text-brand-400" />
          <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">Appearance</h2>
        </div>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Choose how Nexus Workspace looks on this device. Your preference is stored locally.
        </p>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => setTheme('light')}
            aria-pressed={!isDark}
            className={`flex items-center gap-3 rounded-2xl border p-4 text-left backdrop-blur-md transition ${
              !isDark
                ? 'border-brand-400/70 bg-brand-500/15 ring-1 ring-brand-300/70 dark:border-brand-500/50 dark:bg-brand-500/15'
                : 'border-white/60 bg-white/50 hover:bg-white/70 dark:border-white/10 dark:bg-white/[0.05] dark:hover:bg-white/[0.1]'
            }`}
          >
            <span className="tile h-10 w-10 text-amber-500">
              <Sun className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">Light</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Bright, high contrast</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setTheme('dark')}
            aria-pressed={isDark}
            className={`flex items-center gap-3 rounded-2xl border p-4 text-left backdrop-blur-md transition ${
              isDark
                ? 'border-brand-400/70 bg-brand-500/15 ring-1 ring-brand-300/70 dark:border-brand-500/50 dark:bg-brand-500/15'
                : 'border-white/60 bg-white/50 hover:bg-white/70 dark:border-white/10 dark:bg-white/[0.05] dark:hover:bg-white/[0.1]'
            }`}
          >
            <span className="tile h-10 w-10 text-indigo-400">
              <Moon className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">Dark</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Easier on the eyes at night</p>
            </div>
          </button>
        </div>
      </Reveal>

      <Reveal delay={40} className="card p-6">
        <div className="flex items-center gap-2">
          <BellRing className="h-5 w-5 text-brand-600 dark:text-brand-400" />
          <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">Notifications</h2>
        </div>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Get alerted when a task is assigned to you or when one of your tasks is completed.
        </p>

        <div className="mt-4 flex items-center justify-between gap-4 rounded-2xl border border-white/60 bg-white/50 p-4 backdrop-blur-md dark:border-white/10 dark:bg-white/[0.05]">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">In-app alerts</p>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Show a pop-up message whenever a new notification arrives. Your notification list is
              always available from the bell in the top bar.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={alertsEnabled}
            aria-label="Toggle in-app notification alerts"
            onClick={() => setAlertsEnabled(!alertsEnabled)}
            className={`relative inline-flex h-6 w-11 flex-none items-center rounded-full transition ${
              alertsEnabled ? 'bg-brand-600' : 'bg-slate-300 dark:bg-slate-700'
            }`}
          >
            <span
              className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                alertsEnabled ? 'translate-x-[22px]' : 'translate-x-0.5'
              }`}
            />
          </button>
        </div>
      </Reveal>

      <Reveal delay={60} className="card p-6">
        <div className="flex items-center gap-2">
          <UserCog className="h-5 w-5 text-brand-600 dark:text-brand-400" />
          <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">Account</h2>
        </div>
        <dl className="mt-4 divide-y divide-white/40 text-sm dark:divide-white/10">
          <div className="flex items-center justify-between py-2.5">
            <dt className="text-slate-500 dark:text-slate-400">Name</dt>
            <dd className="font-medium text-slate-800 dark:text-slate-100">{user?.fullName}</dd>
          </div>
          <div className="flex items-center justify-between py-2.5">
            <dt className="text-slate-500 dark:text-slate-400">Email</dt>
            <dd className="font-medium text-slate-800 dark:text-slate-100">{user?.email}</dd>
          </div>
          <div className="flex items-center justify-between py-2.5">
            <dt className="text-slate-500 dark:text-slate-400">Role</dt>
            <dd className="font-medium text-slate-800 dark:text-slate-100">{user?.role}</dd>
          </div>
        </dl>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link to="/profile" className="btn-secondary">
            Edit profile & password
          </Link>
          {isAdmin && (
            <Link to="/team" className="btn-secondary">
              <ShieldCheck className="h-4 w-4" />
              Manage team
            </Link>
          )}
        </div>
      </Reveal>

      <Reveal delay={100} className="card p-6">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-brand-600 dark:text-brand-400" />
          <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">Security</h2>
        </div>
        <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-300">
          <li className="flex items-start gap-2">
            <span className="mt-1.5 h-1.5 w-1.5 flex-none rounded-full bg-emerald-500" />
            Sessions use short-lived JWTs stored in httpOnly cookies, never localStorage.
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1.5 h-1.5 w-1.5 flex-none rounded-full bg-emerald-500" />
            Passwords are hashed with bcrypt and never returned by the API.
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1.5 h-1.5 w-1.5 flex-none rounded-full bg-emerald-500" />
            Role-based access control is enforced on the server for every protected route.
          </li>
        </ul>
      </Reveal>

      <Reveal delay={140} className="card p-6">
        <div className="flex items-center gap-2">
          <Info className="h-5 w-5 text-brand-600 dark:text-brand-400" />
          <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">About</h2>
        </div>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          Nexus Workspace · Secure Enterprise Workspace · v1.0
        </p>
        <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
          In-app notifications notify assignees of new tasks and keep administrators informed when
          tasks are completed. Chat, desktop push and audit logging are planned for a future
          release.
        </p>
      </Reveal>
    </div>
  );
}
