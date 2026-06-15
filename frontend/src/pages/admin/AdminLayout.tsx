import { NavLink, Outlet } from 'react-router-dom';

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `block rounded-lg px-3 py-2 text-sm font-medium transition ${
    isActive
      ? 'bg-brand-600 text-white'
      : 'text-gray-700 hover:bg-brand-50 hover:text-brand-700'
  }`;

export function AdminLayout() {
  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 sm:flex-row sm:px-6">
      <aside className="w-full shrink-0 sm:w-56">
        <h1 className="mb-4 text-xl font-bold text-brand-800">Админ-панель</h1>
        <nav className="flex flex-row flex-wrap gap-1 sm:flex-col">
          <NavLink to="/admin" end className={linkClass}>
            Туры
          </NavLink>
          <NavLink to="/admin/categories" className={linkClass}>
            Категории
          </NavLink>
          <NavLink to="/admin/providers" className={linkClass}>
            Провайдеры
          </NavLink>
          <NavLink to="/admin/bookings" className={linkClass}>
            Бронирования
          </NavLink>
          <NavLink to="/admin/reviews" className={linkClass}>
            Отзывы
          </NavLink>
        </nav>
      </aside>
      <div className="min-w-0 flex-1">
        <Outlet />
      </div>
    </div>
  );
}
