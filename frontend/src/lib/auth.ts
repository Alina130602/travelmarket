import type { Role } from '../types';

const TOKEN_KEY = 'tm_token';
const ROLE_KEY = 'tm_role';

export interface JwtPayload {
  sub: string;
  email: string;
  role: Role;
}

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function getStoredRole(): Role | null {
  const role = localStorage.getItem(ROLE_KEY);
  if (role === 'ADMIN' || role === 'USER') return role;
  return null;
}

export function setAuth(token: string, role: Role): void {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(ROLE_KEY, role);
}

export function clearAuth(): void {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(ROLE_KEY);
}

export function decodeJwt(token: string): JwtPayload | null {
  try {
    const payload = token.split('.')[1];
    const json = atob(payload.replace(/-/g, '+').replace(/_/g, '/'));
    return JSON.parse(json) as JwtPayload;
  } catch {
    return null;
  }
}
