import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Compass, LayoutDashboard } from 'lucide-react';
import AuroraBackground from '../components/AuroraBackground';
import { useAuth } from '../hooks/useAuth';

/** 404 page for unknown routes. */
export default function NotFound() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <AuroraBackground />
      <div className="glass-strong glass-sheen relative z-10 flex w-full max-w-md flex-col items-center gap-4 rounded-3xl p-8">
        <span className="tile h-16 w-16 border-brand-200/70 bg-brand-50/80 text-brand-600 dark:border-brand-500/20 dark:bg-brand-500/10 dark:text-brand-300">
          <Compass className="h-8 w-8" />
        </span>
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-brand-500">Error 404</p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">Page not found</h1>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-500 dark:text-slate-400">
            The page you are looking for does not exist or may have been moved.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <button type="button" onClick={() => navigate(-1)} className="btn-secondary">
            <ArrowLeft className="h-4 w-4" />
            Go back
          </button>
          <Link to={isAuthenticated ? '/dashboard' : '/login'} className="btn-primary">
            <LayoutDashboard className="h-4 w-4" />
            {isAuthenticated ? 'Back to dashboard' : 'Sign in'}
          </Link>
        </div>
      </div>
    </div>
  );
}
