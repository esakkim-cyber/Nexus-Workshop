import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ChevronDown, LogOut, Menu, Moon, Settings, Sun, UserCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import Avatar from './Avatar';
import NotificationBell from './NotificationBell';
import { useAuth } from '../hooks/useAuth';
import { useTheme } from '../hooks/useTheme';

const PAGE_TITLES = {
  '/dashboard': 'Overview',
  '/tasks': 'Tasks',
  '/team': 'Team Members',
  '/profile': 'My Profile',
  '/settings': 'Settings',
};

/** Sticky top bar with page title, theme toggle and the user menu. */
export default function Topbar({ onOpenSidebar }) {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) setMenuOpen(false);
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const handleLogout = async () => {
    try {
      await logout();
      toast.success('You have been signed out');
    } catch {
      toast.error('Could not sign out, please try again');
    } finally {
      navigate('/login', { replace: true });
    }
  };

  const title = PAGE_TITLES[location.pathname] || 'Nexus Workspace';

  return (
    <header className="glass-chrome sticky top-0 z-20 border-b">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onOpenSidebar}
          className="rounded-lg p-2 text-slate-500 transition hover:bg-white/60 active:scale-95 lg:hidden dark:text-slate-400 dark:hover:bg-white/[0.08]"
          aria-label="Open navigation"
        >
          <Menu className="h-5 w-5" />
        </button>

        <h1 className="font-display text-base font-semibold tracking-tight text-slate-900 dark:text-white sm:text-lg">{title}</h1>

        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            className="rounded-xl border border-white/60 bg-white/50 p-2 text-slate-500 backdrop-blur-md transition hover:bg-white/80 active:scale-95 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-400 dark:hover:bg-white/[0.12]"
            aria-label="Toggle color theme"
            title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {isDark ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
          </button>

          <NotificationBell />

          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              className="flex items-center gap-2 rounded-xl border border-white/60 bg-white/50 py-1.5 pl-1.5 pr-2.5 backdrop-blur-md transition hover:bg-white/80 active:scale-[0.97] dark:border-white/10 dark:bg-white/[0.06] dark:hover:bg-white/[0.12]"
              aria-haspopup="menu"
              aria-expanded={menuOpen}
            >
              <Avatar name={user?.fullName || ''} size="sm" src={user?.avatarUrl} />
              <span className="hidden text-sm font-medium text-slate-700 dark:text-slate-200 sm:block">
                {user?.fullName}
              </span>
              <ChevronDown className="h-4 w-4 text-slate-400" />
            </button>

            {menuOpen && (
              <div
                role="menu"
                className="glass-strong absolute right-0 mt-2 w-64 origin-top-right animate-scale-in overflow-hidden rounded-2xl"
              >
                <div className="border-b border-white/50 px-4 py-3 dark:border-white/10">
                  <p className="truncate text-sm font-semibold text-slate-800 dark:text-slate-100">
                    {user?.fullName}
                  </p>
                  <p className="truncate text-xs text-slate-500 dark:text-slate-400">{user?.email}</p>
                  <span
                    className={`mt-2 inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${
                      user?.role === 'Admin'
                        ? 'bg-brand-50 text-brand-700 ring-brand-200 dark:bg-brand-500/10 dark:text-brand-300 dark:ring-brand-500/30'
                        : 'bg-slate-100 text-slate-600 ring-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700'
                    }`}
                  >
                    {user?.role}
                  </span>
                </div>

                <div className="p-1.5">
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => navigate('/profile')}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-600 transition hover:bg-white/70 dark:text-slate-300 dark:hover:bg-white/[0.08]"
                  >
                    <UserCircle className="h-4 w-4" />
                    My profile
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => navigate('/settings')}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-600 transition hover:bg-white/70 dark:text-slate-300 dark:hover:bg-white/[0.08]"
                  >
                    <Settings className="h-4 w-4" />
                    Settings
                  </button>
                </div>

                <div className="border-t border-white/50 p-1.5 dark:border-white/10">
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-rose-600 transition hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10"
                  >
                    <LogOut className="h-4 w-4" />
                    Sign out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
