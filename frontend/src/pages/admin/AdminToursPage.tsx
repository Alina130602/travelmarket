import { useCallback, useEffect, useState } from 'react';
import {
  categoriesApi,
  getErrorMessage,
  providersApi,
  toursApi,
} from '../../lib/api';
import type { Category, Provider, Tour } from '../../types';
import { formatPrice } from '../../lib/format';
import { tourDateFromApi, tourDateToApi } from '../../lib/dates';
import { resolveMediaUrl } from '../../lib/media';
import { ImageUploadField } from '../../components/ImageUploadField';
import { ImageGalleryUpload } from '../../components/ImageGalleryUpload';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Textarea } from '../../components/ui/Textarea';
import { Select } from '../../components/ui/Select';

const emptyForm = {
  title: '',
  description: '',
  price: '',
  location: '',
  mainImage: '',
  extraImages: [] as string[],
  startDate: '',
  endDate: '',
  categoryId: '',
  providerId: '',
};

export function AdminToursPage() {
  const [tours, setTours] = useState<Tour[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [providers, setProviders] = useState<Provider[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [t, c, p] = await Promise.all([
        toursApi.list(),
        categoriesApi.list(),
        providersApi.list(),
      ]);
      setTours(t.data);
      setCategories(c.data);
      setProviders(p.data);
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const startEdit = (tour: Tour) => {
    setEditingId(tour.id);
    setForm({
      title: tour.title,
      description: tour.description,
      price: String(tour.price),
      location: tour.location,
      mainImage: tour.mainImage,
      extraImages: tour.images.filter((url) => url !== tour.mainImage),
      startDate: tourDateFromApi(tour.startDate),
      endDate: tourDateFromApi(tour.endDate),
      categoryId: tour.categoryId,
      providerId: tour.providerId,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.mainImage) {
      setError('Загрузите главное фото тура');
      return;
    }
    if (form.endDate < form.startDate) {
      setError('Дата окончания не может быть раньше даты начала');
      return;
    }

    const images =
      form.extraImages.length > 0 ? form.extraImages : [form.mainImage];

    setSaving(true);
    setError('');
    const payload = {
      title: form.title,
      description: form.description,
      price: form.price,
      location: form.location,
      mainImage: form.mainImage,
      images,
      startDate: tourDateToApi(form.startDate),
      endDate: tourDateToApi(form.endDate),
      categoryId: form.categoryId,
      providerId: form.providerId,
    };
    try {
      if (editingId) {
        await toursApi.update(editingId, payload);
      } else {
        await toursApi.create(payload);
      }
      resetForm();
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Удалить тур?')) return;
    try {
      await toursApi.remove(id);
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <h2 className="text-lg font-bold text-gray-900">Управление турами</h2>

      {error && (
        <p className="mt-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      <form
        onSubmit={handleSubmit}
        className="mt-4 space-y-3 rounded-xl border border-brand-100 bg-brand-50/50 p-4"
      >
        <h3 className="font-medium">
          {editingId ? 'Редактировать тур' : 'Новый тур'}
        </h3>
        <Input
          label="Название"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          required
        />
        <Textarea
          label="Описание"
          rows={3}
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          required
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <Input
            label="Цена"
            value={form.price}
            onChange={(e) => setForm({ ...form, price: e.target.value })}
            required
          />
          <Input
            label="Локация"
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            required
          />
        </div>

        <ImageUploadField
          label="Главное фото"
          value={form.mainImage}
          onChange={(mainImage) => setForm({ ...form, mainImage })}
          required
        />

        <ImageGalleryUpload
          label="Дополнительные фото"
          values={form.extraImages}
          onChange={(extraImages) => setForm({ ...form, extraImages })}
        />

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1">
            <Input
              label="Дата начала"
              type="date"
              value={form.startDate}
              onChange={(e) => setForm({ ...form, startDate: e.target.value })}
              required
            />
            <p className="text-xs text-gray-500">
              На сервер: ISO 8601 (UTC), напр. 2025-06-15T00:00:00.000Z
            </p>
          </div>
          <div className="space-y-1">
            <Input
              label="Дата окончания"
              type="date"
              value={form.endDate}
              onChange={(e) => setForm({ ...form, endDate: e.target.value })}
              required
              min={form.startDate || undefined}
            />
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <Select
            label="Категория"
            value={form.categoryId}
            onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
            required
          >
            <option value="">Выберите</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </Select>
          <Select
            label="Провайдер"
            value={form.providerId}
            onChange={(e) => setForm({ ...form, providerId: e.target.value })}
            required
          >
            <option value="">Выберите</option>
            {providers.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </Select>
        </div>
        <div className="flex gap-2">
          <Button type="submit" loading={saving}>
            {editingId ? 'Сохранить' : 'Создать'}
          </Button>
          {editingId && (
            <Button type="button" variant="ghost" onClick={resetForm}>
              Отмена
            </Button>
          )}
        </div>
      </form>

      <ul className="mt-6 divide-y divide-gray-100 rounded-xl border border-gray-100 bg-white">
        {tours.map((t) => (
          <li
            key={t.id}
            className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex gap-3">
              <img
                src={resolveMediaUrl(t.mainImage)}
                alt=""
                className="h-14 w-14 shrink-0 rounded-lg object-cover"
              />
              <div>
                <p className="font-medium">{t.title}</p>
                <p className="text-sm text-gray-500">
                  {t.location} · {formatPrice(t.price)}
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="secondary" onClick={() => startEdit(t)}>
                Изменить
              </Button>
              <Button variant="danger" onClick={() => handleDelete(t.id)}>
                Удалить
              </Button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
