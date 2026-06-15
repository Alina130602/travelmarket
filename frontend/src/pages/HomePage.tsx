import { useCallback, useEffect, useState } from 'react';
import { categoriesApi, getErrorMessage, toursApi } from '../lib/api';
import type { Category, Tour } from '../types';
import { TourCard } from '../components/TourCard';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';

export function HomePage() {
  const [tours, setTours] = useState<Tour[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');

  useEffect(() => {
    categoriesApi
      .list()
      .then(({ data }) => setCategories(data))
      .catch(() => {});
  }, []);

  const loadTours = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const term = search.trim();
      const hasFilter =
        selectedCategories.length > 0 || minPrice || maxPrice;
      const filter = {
        ...(selectedCategories.length && { categoryIds: selectedCategories }),
        ...(minPrice && { minPrice }),
        ...(maxPrice && { maxPrice }),
      };

      if (term) {
        const { data } = await toursApi.search(term, hasFilter ? filter : undefined);
        setTours(data);
      } else if (hasFilter) {
        const { data } = await toursApi.list();
        setTours(
          data.filter((t) => {
            if (
              selectedCategories.length &&
              !selectedCategories.includes(t.categoryId)
            ) {
              return false;
            }
            const price = parseFloat(t.price);
            if (minPrice && price < parseFloat(minPrice)) return false;
            if (maxPrice && price > parseFloat(maxPrice)) return false;
            return true;
          }),
        );
      } else {
        const { data } = await toursApi.list();
        setTours(data);
      }
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setLoading(false);
    }
  }, [search, selectedCategories, minPrice, maxPrice]);

  useEffect(() => {
    loadTours();
  }, [loadTours]);

  const toggleCategory = (id: string) => {
    setSelectedCategories((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id],
    );
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <section className="mb-10 rounded-2xl bg-gradient-to-br from-brand-600 to-brand-800 px-6 py-12 text-white shadow-lg sm:px-10">
        <h1 className="text-3xl font-bold sm:text-4xl">
          Найдите идеальный тур по России
        </h1>
        <p className="mt-2 max-w-xl text-brand-100">
          Агрегатор туристических предложений — пляжный отдых, экскурсии и многое другое от проверенных туроператоров.
        </p>
      </section>

      <div className="mb-8 flex flex-col gap-6 lg:flex-row">
        <aside className="w-full shrink-0 space-y-4 rounded-xl border border-gray-100 bg-white p-5 shadow-sm lg:w-64">
          <h2 className="font-semibold text-gray-900">Фильтры</h2>

          <Input
            label="Поиск"
            placeholder="Название, локация..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <div className="space-y-2">
            <p className="text-sm font-medium text-gray-700">Категории</p>
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => toggleCategory(cat.id)}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                    selectedCategories.includes(cat.id)
                      ? 'bg-brand-600 text-white'
                      : 'bg-brand-50 text-brand-700 hover:bg-brand-100'
                  }`}
                >
                  {cat.title}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Input
              label="Цена от"
              type="number"
              min={0}
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
            />
            <Input
              label="до"
              type="number"
              min={0}
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
            />
          </div>

          <Button className="w-full" onClick={loadTours}>
            Применить
          </Button>
        </aside>

        <div className="flex-1">
          {error && (
            <p className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </p>
          )}
          {loading ? (
            <LoadingSpinner />
          ) : tours.length === 0 ? (
            <p className="py-12 text-center text-gray-500">Туры не найдены</p>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {tours.map((tour) => (
                <TourCard key={tour.id} tour={tour} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
