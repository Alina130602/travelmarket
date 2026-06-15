import { useCallback, useEffect, useState } from 'react';
import { getErrorMessage, reviewsApi } from '../../lib/api';
import type { Review } from '../../types';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { Button } from '../../components/ui/Button';
import { formatDateShort } from '../../lib/format';
import { UserAvatar } from '../../components/UserAvatar';

export function AdminReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await reviewsApi.list();
      setReviews(data);
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleDelete = async (id: string) => {
    if (!confirm('Удалить отзыв?')) return;
    try {
      await reviewsApi.remove(id);
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <h2 className="text-lg font-bold text-gray-900">Модерация отзывов</h2>
      {error && (
        <p className="mt-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}
      <ul className="mt-6 space-y-3">
        {reviews.map((r) => (
          <li
            key={r.id}
            className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="flex gap-3">
                <UserAvatar
                  src={r.user?.avatarUrl}
                  name={r.user?.fullName ?? 'Пользователь'}
                  size="sm"
                />
                <div>
                <p className="font-medium">
                  {r.tour?.title ?? r.tourId} — {r.user?.fullName}
                </p>
                <p className="text-sm text-brand-600">{'★'.repeat(r.rating)}</p>
                {r.comment && (
                  <p className="mt-1 text-sm text-gray-600">{r.comment}</p>
                )}
                <p className="mt-1 text-xs text-gray-400">
                  {formatDateShort(r.createdAt)}
                </p>
                </div>
              </div>
              <Button variant="danger" onClick={() => handleDelete(r.id)}>
                Удалить
              </Button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
