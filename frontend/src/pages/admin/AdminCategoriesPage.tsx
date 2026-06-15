import { useCallback, useEffect, useState } from 'react';
import { categoriesApi, getErrorMessage } from '../../lib/api';
import type { Category } from '../../types';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';

export function AdminCategoriesPage() {
  const [items, setItems] = useState<Category[]>([]);
  const [title, setTitle] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await categoriesApi.list();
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      if (editingId) {
        await categoriesApi.update(editingId, title);
      } else {
        await categoriesApi.create(title);
      }
      setTitle('');
      setEditingId(null);
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Удалить категорию?')) return;
    try {
      await categoriesApi.remove(id);
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <h2 className="text-lg font-bold text-gray-900">Категории</h2>
      {error && (
        <p className="mt-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}
      <form onSubmit={handleSubmit} className="mt-4 flex gap-2">
        <Input
          className="flex-1"
          placeholder="Название категории"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
        <Button type="submit">{editingId ? 'Сохранить' : 'Добавить'}</Button>
        {editingId && (
          <Button
            type="button"
            variant="ghost"
            onClick={() => {
              setEditingId(null);
              setTitle('');
            }}
          >
            Отмена
          </Button>
        )}
      </form>
      <ul className="mt-6 divide-y rounded-xl border border-gray-100 bg-white">
        {items.map((c) => (
          <li
            key={c.id}
            className="flex items-center justify-between px-4 py-3"
          >
            <span>{c.title}</span>
            <div className="flex gap-2">
              <Button
                variant="secondary"
                onClick={() => {
                  setEditingId(c.id);
                  setTitle(c.title);
                }}
              >
                Изменить
              </Button>
              <Button variant="danger" onClick={() => handleDelete(c.id)}>
                Удалить
              </Button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
