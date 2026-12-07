import { Waypoints } from 'lucide-react';

/** Application wordmark. */
export default function Logo({ compact = false, className = '' }) {
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-violet-500 shadow-glow ring-1 ring-white/40">
        <Waypoints className="h-5 w-5 text-white" strokeWidth={2.5} />
      </span>
      {!compact && (
        <span className="text-[15px] font-bold tracking-tight text-slate-900 dark:text-white">
          Nexus <span className="text-brand-600 dark:text-brand-400">Workspace</span>
        </span>
      )}
    </div>
  );
}
