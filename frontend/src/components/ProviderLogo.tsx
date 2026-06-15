import { useState } from 'react';
import { resolveMediaUrl } from '../lib/media';

interface ProviderLogoProps {
  src?: string | null;
  name: string;
  className?: string;
}

export function ProviderLogo({
  src,
  name,
  className = 'h-14 w-14',
}: ProviderLogoProps) {
  const [broken, setBroken] = useState(false);
  const url = resolveMediaUrl(src);
  const initial = (name.trim().charAt(0) || 'T').toUpperCase();
  const base = `shrink-0 rounded-xl ring-2 ring-brand-100 bg-white ${className}`;

  if (url && !broken) {
    return (
      <img
        src={url}
        alt={name}
        className={`${base} object-contain p-1`}
        onError={() => setBroken(true)}
      />
    );
  }

  return (
    <span
      className={`flex items-center justify-center bg-brand-100 text-lg font-bold text-brand-600 ${base}`}
    >
      {initial}
    </span>
  );
}
