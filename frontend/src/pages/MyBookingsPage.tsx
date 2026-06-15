import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { bookingsApi, getErrorMessage, toursApi } from '../lib/api';
import type { Booking, Tour } from '../types';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { StatusBadge } from '../components/StatusBadge';
import { formatDateShort, formatPrice } from '../lib/format';

type BookingWithTour = Booking & { tour?: Tour };

export function MyBookingsPage() {
  const [bookings, setBookings] = useState<BookingWithTour[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    bookingsApi
      .my()
      .then(async ({ data }) => {
        const withTours = await Promise.all(
          data.map(async (b) => {
            try {
              const { data: tour } = await toursApi.get(b.tourId);
              return { ...b, tour };
            } catch {
              return b;
            }
          }),
        );
        setBookings(withTours);
      })
      .catch((e) => setError(getErrorMessage(e)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-bold text-gray-900">Мои бронирования</h1>

      {error && (
        <p className="mt-4 rounded-lg bg-red-50 px-4 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      {bookings.length === 0 ? (
        <p className="mt-8 text-center text-gray-500">
          У вас пока нет бронирований.{' '}
          <Link to="/" className="text-brand-600 hover:underline">
            Выбрать тур
          </Link>
        </p>
      ) : (
        <ul className="mt-6 space-y-4">
          {bookings.map((b) => (
            <li
              key={b.id}
              className="flex flex-col gap-2 rounded-xl border border-gray-100 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                {b.tour ? (
                  <Link
                    to={`/tours/${b.tour.id}`}
                    className="font-semibold text-brand-700 hover:underline"
                  >
                    {b.tour.title}
                  </Link>
                ) : (
                  <span className="text-gray-600">Тур #{b.tourId.slice(0, 8)}</span>
                )}
                <p className="text-sm text-gray-500">
                  {formatDateShort(b.createdAt)}
                  {b.tour && ` · ${formatPrice(b.tour.price)}`}
                </p>
              </div>
              <StatusBadge status={b.status} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
