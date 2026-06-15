import { Link } from 'react-router-dom';
import type { Tour } from '../types';
import { formatDateShort, formatPrice } from '../lib/format';
import { resolveMediaUrl } from '../lib/media';
import { ProviderLogo } from './ProviderLogo';

export function TourCard({ tour }: { tour: Tour }) {
  return (
    <Link
      to={`/tours/${tour.id}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm transition hover:border-brand-200 hover:shadow-md"
    >
      <div className="aspect-[4/3] overflow-hidden bg-brand-50">
        <img
          src={resolveMediaUrl(tour.mainImage)}
          alt={tour.title}
          className="h-full w-full object-cover transition group-hover:scale-105"
        />
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-center justify-between gap-2">
          {tour.category && (
            <span className="text-xs font-medium uppercase tracking-wide text-brand-600">
              {tour.category.title}
            </span>
          )}
          {tour.provider && (
            <ProviderLogo
              src={tour.provider.logoUrl}
              name={tour.provider.name}
              className="h-8 w-8"
            />
          )}
        </div>
        <h3 className="text-lg font-semibold text-gray-900 group-hover:text-brand-700">
          {tour.title}
        </h3>
        <p className="text-sm text-gray-500">{tour.location}</p>
        <div className="mt-auto flex items-center justify-between pt-2">
          <span className="text-lg font-bold text-brand-700">
            {formatPrice(tour.price)}
          </span>
          <span className="text-xs text-gray-400">
            {formatDateShort(tour.startDate)}
          </span>
        </div>
      </div>
    </Link>
  );
}
