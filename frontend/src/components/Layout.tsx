import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UserAvatar } from './UserAvatar';

export function Layout() {
  const { isAuthenticated, isAdmin, user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `block rounded-lg px-3 py-2 text-base font-medium transition md:inline-block md:px-0 md:py-0 md:text-sm ${
      isActive
        ? 'bg-brand-50 text-brand-700 md:bg-transparent'
        : 'text-gray-700 hover:bg-brand-50 hover:text-brand-600 md:text-gray-600 md:hover:bg-transparent'
    }`;

  const navItems = (
    <>
      <NavLink to="/" className={navLinkClass} end onClick={() => setMenuOpen(false)}>
        Каталог
      </NavLink>
      {isAuthenticated && (
        <>
          <NavLink
            to="/bookings"
            className={navLinkClass}
            onClick={() => setMenuOpen(false)}
          >
            Мои брони
          </NavLink>
          <NavLink
            to="/profile"
            className={navLinkClass}
            onClick={() => setMenuOpen(false)}
          >
            Профиль
          </NavLink>
        </>
      )}
      {isAdmin && (
        <NavLink
          to="/admin"
          className={navLinkClass}
          onClick={() => setMenuOpen(false)}
        >
          Админ-панель
        </NavLink>
      )}
    </>
  );

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b border-brand-100 bg-white shadow-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 sm:py-4">
          <Link to="/" className="flex min-w-0 items-center gap-2">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-600 text-lg font-bold text-white">
              T
            </span>
            <span className="truncate text-lg font-bold text-brand-800">
              TravelMarket
            </span>
          </Link>

          <nav className="hidden items-center gap-5 md:flex">{navItems}</nav>

          <div className="hidden items-center gap-3 md:flex">
            {isAuthenticated ? (
              <>
                <UserAvatar
                  src={user?.avatarUrl}
                  name={user?.fullName ?? ''}
                  size="sm"
                />
                <span className="max-w-[8rem] truncate text-sm text-gray-600 lg:max-w-none">
                  {user?.fullName}
                </span>
                <button
                  type="button"
                  onClick={logout}
                  className="text-sm font-medium text-gray-500 hover:text-brand-700"
                >
                  Выйти
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-sm font-medium text-gray-600 hover:text-brand-700"
                >
                  Войти
                </Link>
                <Link
                  to="/register"
                  className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
                >
                  Регистрация
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-brand-200 text-brand-700 md:hidden"
            onClick={() => setMenuOpen((o) => !o)}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Закрыть меню' : 'Открыть меню'}
          >
            {menuOpen ? (
              <span className="text-xl leading-none">×</span>
            ) : (
              <span className="flex flex-col gap-1.5" aria-hidden>
                <span className="block h-0.5 w-5 rounded bg-current" />
                <span className="block h-0.5 w-5 rounded bg-current" />
                <span className="block h-0.5 w-5 rounded bg-current" />
              </span>
            )}
          </button>
        </div>

        {menuOpen && (
          <div className="border-t border-brand-100 bg-white px-4 py-4 md:hidden">
            <nav className="flex flex-col gap-1">{navItems}</nav>
            <div className="mt-4 flex flex-col gap-3 border-t border-brand-100 pt-4">
              {isAuthenticated ? (
                <>
                  <div className="flex items-center gap-3 px-3">
                    <UserAvatar
                      src={user?.avatarUrl}
                      name={user?.fullName ?? ''}
                      size="sm"
                    />
                    <span className="font-medium text-gray-800">
                      {user?.fullName}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      logout();
                      setMenuOpen(false);
                    }}
                    className="rounded-lg px-3 py-2 text-left text-base font-medium text-gray-600 hover:bg-brand-50"
                  >
                    Выйти
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="rounded-lg px-3 py-2 text-center font-medium text-brand-700 ring-1 ring-brand-600"
                    onClick={() => setMenuOpen(false)}
                  >
                    Войти
                  </Link>
                  <Link
                    to="/register"
                    className="rounded-lg bg-brand-600 px-3 py-2 text-center font-medium text-white hover:bg-brand-700"
                    onClick={() => setMenuOpen(false)}
                  >
                    Регистрация
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-brand-100 bg-brand-50 py-6 sm:py-8">
        <div className="mx-auto max-w-7xl px-4 text-center text-sm text-gray-500 sm:px-6">
          © {new Date().getFullYear()} Travel Marketplace — агрегатор туристических
          туров
        </div>
      </footer>
    </div>
  );
}
