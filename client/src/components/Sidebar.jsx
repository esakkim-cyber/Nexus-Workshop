import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  ListChecks,
  Settings,
  UserCircle,
  Users,
  X,
} from 'lucide-react';
import Logo from './Logo';
import { useAuth } from '../hooks/useAuth';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { to: '/tasks', label: 'Tasks', icon: ListChecks },
  { to: '/team', label: 'Team Members', icon: Users, adminOnly: true },
  { to: '/profile', label: 'My Profile', icon: UserCircle },
  { to: '/settings', label: 'Settings', icon: Settings },
];

/** Responsive sidebar navigation. Administrator-only items are hidden for members. */
export default function Sidebar({ open, onClose }) {
  const { isAdmin } = useAuth();
  const items = NAV_ITEMS.filter((item) => !item.adminOnly || isAdmin);

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/40 backdrop-blur-sm lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`glass-chrome fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r transition-transform duration-200 ease-out lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
        aria-label="Primary navigation"
      >
        <div className="flex h-16 items-center justify-between px-5">
          <Logo />
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 lg:hidden dark:hover:bg-slate-800"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-2">
          {items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onClose}
              className={({ isActive }) =>
                `group relative flex items-center gap-3 rounded-xl border px-3 py-2.5 text-sm font-medium transition duration-200 active:scale-[0.98] ${
                  isActive
                    ? 'border-white/60 bg-white/80 text-brand-700 shadow-glass dark:border-white/10 dark:bg-white/10 dark:text-brand-200'
                    : 'border-transparent text-slate-600 hover:bg-white/60 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.08] dark:hover:text-slate-200'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={`absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-gradient-to-b from-brand-500 to-violet-500 transition-all duration-300 ${
                      isActive ? 'translate-x-0 opacity-100' : '-translate-x-1 opacity-0'
                    }`}
                    aria-hidden="true"
                  />
                  <item.icon
                    className={`h-[18px] w-[18px] transition-transform duration-200 group-hover:scale-110 ${
                      isActive ? 'text-brand-600 dark:text-brand-300' : ''
                    }`}
                  />
                  {item.label}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-white/50 p-4 dark:border-white/10">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Nexus Workspace · v1.0</p>
          <p className="mt-0.5 text-xs text-slate-400 dark:text-slate-500">
            Secure enterprise workspace
          </p>
        </div>
      </aside>
    </>
  );
}
