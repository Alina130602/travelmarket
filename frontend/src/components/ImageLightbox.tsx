import { useCallback, useEffect } from 'react';
import { resolveMediaUrl } from '../lib/media';

interface ImageLightboxProps {
  images: string[];
  index: number;
  onClose: () => void;
  onIndexChange: (index: number) => void;
  alt?: string;
}

export function ImageLightbox({
  images,
  index,
  onClose,
  onIndexChange,
  alt = 'Фото тура',
}: ImageLightboxProps) {
  const hasPrev = index > 0;
  const hasNext = index < images.length - 1;

  const goPrev = useCallback(() => {
    if (hasPrev) onIndexChange(index - 1);
  }, [hasPrev, index, onIndexChange]);

  const goNext = useCallback(() => {
    if (hasNext) onIndexChange(index + 1);
  }, [hasNext, index, onIndexChange]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') goPrev();
      if (e.key === 'ArrowRight') goNext();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose, goPrev, goNext]);

  if (images.length === 0) return null;

  const src = resolveMediaUrl(images[index]);

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-black/90"
      role="dialog"
      aria-modal="true"
      aria-label="Просмотр фото"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex items-center justify-between gap-2 px-4 py-3 text-white">
        <span className="text-sm tabular-nums">
          {index + 1} / {images.length}
        </span>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg px-3 py-1.5 text-2xl leading-none hover:bg-white/10"
          aria-label="Закрыть"
        >
          ×
        </button>
      </div>

      <div
        className="relative flex flex-1 items-center justify-center px-4 pb-4"
        onClick={(e) => e.stopPropagation()}
      >
        {hasPrev && (
          <button
            type="button"
            onClick={goPrev}
            className="absolute left-2 z-10 rounded-full bg-white/10 p-3 text-white backdrop-blur hover:bg-white/20 sm:left-4"
            aria-label="Предыдущее фото"
          >
            ‹
          </button>
        )}

        <img
          src={src}
          alt={`${alt}, ${index + 1}`}
          className="max-h-[calc(100vh-8rem)] max-w-full object-contain"
        />

        {hasNext && (
          <button
            type="button"
            onClick={goNext}
            className="absolute right-2 z-10 rounded-full bg-white/10 p-3 text-white backdrop-blur hover:bg-white/20 sm:right-4"
            aria-label="Следующее фото"
          >
            ›
          </button>
        )}
      </div>

      {images.length > 1 && (
        <div
          className="flex gap-2 overflow-x-auto px-4 pb-4"
          onClick={(e) => e.stopPropagation()}
        >
          {images.map((img, i) => (
            <button
              key={img}
              type="button"
              onClick={() => onIndexChange(i)}
              className={`shrink-0 overflow-hidden rounded-lg ring-2 transition ${
                i === index ? 'ring-brand-400' : 'ring-transparent opacity-70 hover:opacity-100'
              }`}
            >
              <img
                src={resolveMediaUrl(img)}
                alt=""
                className="h-16 w-24 object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
