import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  bookingsApi,
  getErrorMessage,
  providersApi,
  reviewsApi,
  toursApi,
} from '../lib/api';
import type { Provider, Review, Tour } from '../types';
import { useAuth } from '../context/AuthContext';
import { formatDate, formatPrice } from '../lib/format';
import { resolveMediaUrl } from '../lib/media';
import { UserAvatar } from '../components/UserAvatar';
import { ProviderLogo } from '../components/ProviderLogo';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { Button } from '../components/ui/Button';
import { Textarea } from '../components/ui/Textarea';
import { StarRating } from '../components/StarRating';
import { ImageLightbox } from '../components/ImageLightbox';
import { buildTourGallery } from '../lib/tourGallery';

export function TourDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { isAuthenticated } = useAuth();
  const [tour, setTour] = useState<Tour | null>(null);
  const [provider, setProvider] = useState<Provider | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewLoading, setReviewLoading] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const gallery = useMemo(
    () => (tour ? buildTourGallery(tour.mainImage, tour.images) : []),
    [tour],
  );

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    Promise.all([
      toursApi.get(id),
      reviewsApi.byTour(id),
    ])
      .then(async ([tourRes, reviewsRes]) => {
        setTour(tourRes.data);
        setReviews(reviewsRes.data);
        const { data: prov } = await providersApi.get(tourRes.data.providerId);
        setProvider(prov);
      })
      .catch((e) => setError(getErrorMessage(e)))
      .finally(() => setLoading(false));
  }, [id]);

  const handleBook = async () => {
    if (!id) return;
    setBookingLoading(true);
    setMessage('');
    setError('');
    try {
      await bookingsApi.book(id);
      setMessage('Заявка на бронирование отправлена!');
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setBookingLoading(false);
    }
  };

  const handleReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;
    setReviewLoading(true);
    setError('');
    try {
      await reviewsApi.write({ tourId: id, rating, comment });
      const { data } = await reviewsApi.byTour(id);
      setReviews(data);
      setComment('');
      setMessage('Отзыв опубликован');
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setReviewLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (!tour) {
    return (
      <p className="py-12 text-center text-gray-500">
        {error || 'Тур не найден'}
      </p>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <Link to="/" className="text-sm text-brand-600 hover:underline">
        ← Назад к каталогу
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-2">
        <div className="space-y-3">
          <button
            type="button"
            onClick={() => setLightboxIndex(0)}
            className="group relative w-full overflow-hidden rounded-2xl shadow-md focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2"
          >
            <img
              src={resolveMediaUrl(tour.mainImage)}
              alt={tour.title}
              className="aspect-[4/3] w-full object-cover transition group-hover:scale-[1.02] sm:aspect-[16/10]"
            />
            <span className="absolute bottom-3 right-3 rounded-full bg-black/50 px-3 py-1 text-xs font-medium text-white backdrop-blur">
              Открыть галерею
              {gallery.length > 1 && ` · ${gallery.length} фото`}
            </span>
          </button>
          {gallery.length > 1 && (
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
              {gallery.map((img, i) => (
                <button
                  key={img}
                  type="button"
                  onClick={() => setLightboxIndex(i)}
                  className="overflow-hidden rounded-lg ring-offset-2 transition hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-brand-500"
                >
                  <img
                    src={resolveMediaUrl(img)}
                    alt=""
                    className="aspect-video w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <h1 className="text-3xl font-bold text-gray-900">{tour.title}</h1>
          <p className="mt-1 text-gray-500">{tour.location}</p>
          <p className="mt-4 text-3xl font-bold text-brand-700">
            {formatPrice(tour.price)}
          </p>
          <p className="mt-2 text-sm text-gray-600">
            {formatDate(tour.startDate)} — {formatDate(tour.endDate)}
          </p>

          {/* Измененный блок описания тура */}
          {tour.description && (
            <div className="mt-6 flex flex-col gap-3 leading-relaxed text-gray-700">
              {tour.description.split('\n').map((paragraph, index) => (
                paragraph.trim() && <p key={index}>{paragraph}</p>
              ))}
            </div>
          )}

          {provider && (
            <div className="mt-6 flex gap-4 rounded-xl border border-brand-100 bg-brand-50 p-4">
              <ProviderLogo
                src={provider.logoUrl}
                name={provider.name}
                className="h-16 w-16"
              />
              <div className="min-w-0">
                <h3 className="font-semibold text-brand-800">Туроператор</h3>
                <p className="mt-1 font-medium">{provider.name}</p>
                {provider.description && (
                  <p className="mt-1 text-sm text-gray-600">{provider.description}</p>
                )}
              </div>
            </div>
          )}

          {message && (
            <p className="mt-4 rounded-lg bg-green-50 px-4 py-2 text-sm text-green-800">
              {message}
            </p>
          )}
          {error && (
            <p className="mt-4 rounded-lg bg-red-50 px-4 py-2 text-sm text-red-700">
              {error}
            </p>
          )}

          {isAuthenticated ? (
            <Button className="mt-6" loading={bookingLoading} onClick={handleBook}>
              Забронировать тур
            </Button>
          ) : (
            <p className="mt-6 text-sm text-gray-600">
              <Link to="/login" className="font-medium text-brand-600 hover:underline">
                Войдите
              </Link>
              , чтобы забронировать тур
            </p>
          )}
        </div>
      </div>

      <section className="mt-12">
        <h2 className="text-xl font-bold text-gray-900">Отзывы</h2>
        {reviews.length === 0 ? (
          <p className="mt-4 text-gray-500">Пока нет отзывов</p>
        ) : (
          <ul className="mt-4 space-y-4">
            {reviews.map((r) => (
              <li
                key={r.id}
                className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <UserAvatar
                      src={r.user?.avatarUrl}
                      name={r.user?.fullName ?? 'Пользователь'}
                      size="sm"
                    />
                    <span className="font-medium">
                      {r.user?.fullName ?? 'Пользователь'}
                    </span>
                  </div>
                  <StarRating value={r.rating} size="sm" />
                </div>
                {r.comment && (
                  <p className="mt-2 text-sm text-gray-600">{r.comment}</p>
                )}
              </li>
            ))}
          </ul>
        )}

        {isAuthenticated && (
          <form onSubmit={handleReview} className="mt-6 max-w-lg space-y-4 rounded-xl border border-brand-100 p-5">
            <h3 className="font-semibold">Оставить отзыв</h3>
            <StarRating
              label="Оценка"
              value={rating}
              onChange={setRating}
            />
            <Textarea
              label="Комментарий"
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              required
              minLength={3}
            />
            <Button type="submit" loading={reviewLoading}>
              Отправить
            </Button>
          </form>
        )}
      </section>

      {lightboxIndex !== null && (
        <ImageLightbox
          images={gallery}
          index={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onIndexChange={setLightboxIndex}
          alt={tour.title}
        />
      )}
    </div>
  );
}