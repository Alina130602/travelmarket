import { useCallback, useEffect, useState } from 'react';
import { getErrorMessage, providersApi } from '../../lib/api';
import { uploadImageAndGetUrl } from '../../lib/upload';
import type { Provider } from '../../types';
import { ProviderLogo } from '../../components/ProviderLogo';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Textarea } from '../../components/ui/Textarea';

const empty = { name: '', description: '', logoUrl: '' };

export function AdminProvidersPage() {
  const [items, setItems] = useState<Provider[]>([]);
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await providersApi.list();
      setItems(data);
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingLogo(true);
    setError('');
    try {
      const url = await uploadImageAndGetUrl(file);
      setForm((prev) => ({ ...prev, logoUrl: url }));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setUploadingLogo(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const payload = {
      name: form.name,
      ...(form.description && { description: form.description }),
      ...(form.logoUrl && { logoUrl: form.logoUrl }),
    };
    try {
      if (editingId) {
        await providersApi.update(editingId, payload);
      } else {
        await providersApi.create(payload);
      }
      setForm(empty);
      setEditingId(null);
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Удалить провайдера?')) return;
    try {
      await providersApi.remove(id);
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <h2 className="text-lg font-bold text-gray-900">Туроператоры</h2>
      {error && (
        <p className="mt-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}
      <form onSubmit={handleSubmit} className="mt-4 space-y-3 rounded-xl border border-brand-100 p-4">
        <div className="flex items-center gap-4">
          <ProviderLogo
            src={form.logoUrl}
            name={form.name || 'Провайдер'}
            className="h-16 w-16"
          />
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Логотип
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={handleLogoUpload}
              disabled={uploadingLogo}
              className="mt-1 text-sm"
            />
            {uploadingLogo && (
              <p className="text-xs text-gray-500">Загрузка на сервер…</p>
            )}
          </div>
        </div>
        <Input
          label="Название"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          required
        />
        <Textarea
          label="Описание"
          rows={2}
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
        />
        <div className="flex gap-2">
          <Button type="submit">{editingId ? 'Сохранить' : 'Добавить'}</Button>
          {editingId && (
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setEditingId(null);
                setForm(empty);
              }}
            >
              Отмена
            </Button>
          )}
        </div>
      </form>
      <ul className="mt-6 divide-y rounded-xl border border-gray-100 bg-white">
        {items.map((p) => (
          <li
            key={p.id}
            className="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-center gap-3">
              <ProviderLogo src={p.logoUrl} name={p.name} className="h-12 w-12" />
              <div>
                <p className="font-medium">{p.name}</p>
                {p.description && (
                  <p className="text-sm text-gray-500 line-clamp-1">{p.description}</p>
                )}
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                variant="secondary"
                onClick={() => {
                  setEditingId(p.id);
                  setForm({
                    name: p.name,
                    description: p.description ?? '',
                    logoUrl: p.logoUrl ?? '',
                  });
                }}
              >
                Изменить
              </Button>
              <Button variant="danger" onClick={() => handleDelete(p.id)}>
                Удалить
              </Button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
