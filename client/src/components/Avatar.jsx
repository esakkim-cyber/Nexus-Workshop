import { useState } from 'react';
import { initials } from '../utils/format';

const PALETTE = [
  'bg-indigo-500',
  'bg-violet-500',
  'bg-sky-500',
  'bg-emerald-500',
  'bg-amber-500',
  'bg-rose-500',
  'bg-teal-500',
];

const colorFor = (name = '') => {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) hash = (hash * 31 + name.charCodeAt(i)) % PALETTE.length;
  return PALETTE[hash];
};

const SIZES = {
  sm: 'h-8 w-8 text-[11px]',
  md: 'h-9 w-9 text-xs',
  lg: 'h-12 w-12 text-sm',
};

/**
 * Avatar with a deterministic initials fallback.
 * When `src` is provided the image is shown; if it fails to load (or is
 * absent) the component gracefully falls back to the colored initials badge.
 */
export default function Avatar({ name = '', size = 'md', src = null, className = '' }) {
  const [failed, setFailed] = useState(false);
  const sizeClasses = SIZES[size] || SIZES.md;
  const ring = 'ring-2 ring-white/60 dark:ring-white/10';

  if (src && !failed) {
    return (
      <img
        src={src}
        alt={name ? `${name} avatar` : 'User avatar'}
        title={name}
        loading="lazy"
        decoding="async"
        onError={() => setFailed(true)}
        className={`inline-flex flex-none rounded-full object-cover ${ring} ${sizeClasses} ${className}`}
      />
    );
  }

  return (
    <span
      className={`inline-flex flex-none items-center justify-center rounded-full font-semibold text-white ${ring} ${colorFor(
        name
      )} ${sizeClasses} ${className}`}
      title={name}
    >
      {initials(name)}
    </span>
  );
}
