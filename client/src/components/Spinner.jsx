import { Loader2 } from 'lucide-react';

/** Small inline spinner. */
export default function Spinner({ className = 'h-4 w-4' }) {
  return <Loader2 className={`animate-spin ${className}`} aria-hidden="true" />;
}
