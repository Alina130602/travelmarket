import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { Role, User } from '../types';
import {
  clearAuth,
  decodeJwt,
  getStoredRole,
  getStoredToken,
  setAuth,
} from '../lib/auth';
import { authApi, getErrorMessage, usersApi } from '../lib/api';

interface AuthContextValue {
  user: User | null;
  role: Role | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (
    email: string,
    password: string,
    fullName: string,
  ) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<Role | null>(getStoredRole());
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      setUser(null);
      setRole(null);
      return;
    }
    const payload = decodeJwt(token);
    if (!payload) {
      clearAuth();
      setUser(null);
      setRole(null);
      return;
    }
    setRole(payload.role);
    const { data } = await usersApi.get(payload.sub);
    setUser(data);
  }, []);

  useEffect(() => {
    refreshUser()
      .catch(() => {
        clearAuth();
        setUser(null);
        setRole(null);
      })
      .finally(() => setLoading(false));
  }, [refreshUser]);

  const login = useCallback(
    async (email: string, password: string) => {
      const { data } = await authApi.login(email, password);
      setAuth(data.token, data.role);
      setRole(data.role);
      const payload = decodeJwt(data.token);
      if (payload) {
        const { data: profile } = await usersApi.get(payload.sub);
        setUser(profile);
      }
    },
    [],
  );

  const register = useCallback(
    async (email: string, password: string, fullName: string) => {
      const { data } = await authApi.register(email, password, fullName);
      setAuth(data.token, data.role);
      setRole(data.role);
      const payload = decodeJwt(data.token);
      if (payload) {
        const { data: profile } = await usersApi.get(payload.sub);
        setUser(profile);
      }
    },
    [],
  );

  const logout = useCallback(() => {
    clearAuth();
    setUser(null);
    setRole(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      role,
      isAuthenticated: !!user && !!getStoredToken(),
      isAdmin: role === 'ADMIN',
      loading,
      login,
      register,
      logout,
      refreshUser,
    }),
    [user, role, loading, login, register, logout, refreshUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

export { getErrorMessage };
