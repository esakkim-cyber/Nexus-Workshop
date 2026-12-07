import { Loader2 } from 'lucide-react';
import AuroraBackground from './AuroraBackground';

/** Full-page loading state used while the session is being restored. */
export default function LoadingScreen({ label = 'Loading…' }) {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center gap-3">
      <AuroraBackground />
      <div className="glass-strong relative z-10 flex flex-col items-center gap-3 rounded-3xl px-10 py-8">
        <Loader2 className="h-8 w-8 animate-spin text-brand-600 dark:text-brand-400" />
        <p className="text-sm text-slate-500 dark:text-slate-400">{label}</p>
      </div>
    </div>
  );
}
