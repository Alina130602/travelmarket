import { useCallback, useEffect, useState } from 'react';
import { bookingsApi, getErrorMessage } from '../../lib/api';
import type { Booking, BookingStatus } from '../../types';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { StatusBadge } from '../../components/StatusBadge';
import { Select } from '../../components/ui/Select';
import { Button } from '../../components/ui/Button';
import { formatDateShort } from '../../lib/format';
import { UserAvatar } from '../../components/UserAvatar';

export function AdminBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [statusFilter, setStatusFilter] = useState<BookingStatus | ''>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = statusFilter
        ? await bookingsApi.filter({ status: statusFilter })
        : await bookingsApi.list();
      setBookings(data);
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const updateStatus = async (id: string, status: BookingStatus) => {
    try {
      await bookingsApi.update(id, { status });
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <h2 className="text-lg font-bold text-gray-900">Бронирования</h2>

      <div className="mt-4 max-w-xs">
        <Select
          label="Фильтр по статусу"
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(e.target.value as BookingStatus | '')
          }
        >
          <option value="">Все</option>
          <option value="PENDING">Ожидает</option>
          <option value="APPROVED">Подтверждено</option>
          <option value="REJECTED">Отклонено</option>
        </Select>
      </div>

      {error && (
        <p className="mt-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      <ul className="mt-6 space-y-3">
        {bookings.map((b) => (
          <li
            key={b.id}
            className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="flex gap-3">
                <UserAvatar
                  src={b.user?.avatarUrl}
                  name={b.user?.fullName ?? 'Пользователь'}
                  size="sm"
                />
                <div>
                  <p className="font-medium">
                    {b.tour?.title ?? `Тур ${b.tourId.slice(0, 8)}`}
                  </p>
                  
                  {/* Обновленная строка с выводом Имени, Email и Даты */}
                  <div className="text-sm text-gray-500">
                    <span>{b.user?.fullName ?? b.userId}</span>
                    {b.user?.email && (
                      <>
                        {' · '}
                        <a 
                          href={`mailto:${b.user.email}`} 
                          className="text-brand-600 hover:underline"
                          onClick={(e) => e.stopPropagation()} 
                        >
                          {b.user.email}
                        </a>
                      </>
                    )}
                    {' · '}
                    <span>{formatDateShort(b.createdAt)}</span>
                  </div>

                </div>
              </div>
              <StatusBadge status={b.status} />
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {(['PENDING', 'APPROVED', 'REJECTED'] as BookingStatus[]).map(
                (s) => (
                  <Button
                    key={s}
                    variant={b.status === s ? 'primary' : 'secondary'}
                    onClick={() => updateStatus(b.id, s)}
                  >
                    {s === 'PENDING'
                      ? 'Ожидает'
                      : s === 'APPROVED'
                        ? 'Подтвердить'
                        : 'Отклонить'}
                  </Button>
                ),
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}