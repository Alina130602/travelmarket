import { useState } from 'react';

const sizeClasses = {
  sm: 'text-lg leading-none',
  md: 'text-2xl leading-none',
};

interface StarRatingProps {
  value: number;
  onChange?: (value: number) => void;
  label?: string;
  size?: keyof typeof sizeClasses;
}

export function StarRating({
  value,
  onChange,
  label,
  size = 'md',
}: StarRatingProps) {
  const interactive = !!onChange;
  const [hover, setHover] = useState(0);
  const active = hover || value;

  return (
    <div className="space-y-1">
      {label && (
        <span className="block text-sm font-medium text-gray-700">{label}</span>
      )}
      <div
        className="flex gap-0.5"
        role={interactive ? 'radiogroup' : 'img'}
        aria-label={interactive ? undefined : `Оценка ${value} из 5`}
        onMouseLeave={() => interactive && setHover(0)}
      >
        {[1, 2, 3, 4, 5].map((star) => {
          const filled = star <= active;
          const StarEl = interactive ? 'button' : 'span';
          return (
            <StarEl
              key={star}
              type={interactive ? 'button' : undefined}
              role={interactive ? 'radio' : undefined}
              aria-checked={interactive ? star === value : undefined}
              aria-label={interactive ? `${star} из 5` : undefined}
              disabled={!interactive}
              onClick={() => onChange?.(star)}
              onMouseEnter={() => interactive && setHover(star)}
              className={`${sizeClasses[size]} transition ${
                interactive
                  ? 'cursor-pointer rounded p-0.5 hover:scale-110 focus:outline-none focus:ring-2 focus:ring-brand-300'
                  : ''
              } ${filled ? 'text-brand-500' : 'text-gray-300'}`}
            >
              ★
            </StarEl>
          );
        })}
      </div>
      {interactive && (
        <p className="text-xs text-gray-500">
          {value > 0 ? `Выбрано: ${value} из 5` : 'Нажмите на звезду'}
        </p>
      )}
    </div>
  );
}
