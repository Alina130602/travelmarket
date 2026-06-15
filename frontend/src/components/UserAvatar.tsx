import { useState } from 'react';
import { resolveMediaUrl } from '../lib/media';

const sizeClasses = {
  sm: 'h-8 w-8 text-xs',
  md: 'h-12 w-12 text-sm',
  lg: 'h-20 w-20 text-2xl',
};

interface UserAvatarProps {
  src?: string | null;
  name: string;
  size?: keyof typeof sizeClasses;
  className?: string;
}

export function UserAvatar({
  src,
  name,
  size = 'md',
  className = '',
}: UserAvatarProps) {
  const [broken, setBroken] = useState(false);
  const url = resolveMediaUrl(src);
  const initial = (name.trim().charAt(0) || '?').toUpperCase();
  const base = `shrink-0 rounded-full ring-2 ring-brand-100 ${sizeClasses[size]} ${className}`;

  if (url && !broken) {
    return (
      <img
        src={url}
        alt={name}
        className={`${base} object-cover bg-brand-50`}
        onError={() => setBroken(true)}
      />
    );
  }

  return (
    <span
      className={`flex items-center justify-center bg-brand-100 font-bold text-brand-600 ${base}`}
      aria-hidden={!name}
    >
      {initial}
    </span>
  );
}
