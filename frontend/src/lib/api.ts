import axios, { type AxiosError } from 'axios';
import type {
  AuthResponse,
  Booking,
  BookingFilter,
  Category,
  Provider,
  Review,
  Tour,
  TourFilter,
  User,
} from '../types';
import { clearAuth, getStoredToken } from './auth';
import { API_BASE } from './media';

export const api = axios.create({
  baseURL: API_BASE,
});

api.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      clearAuth();
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  },
);

export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as { message?: string | string[] };
    if (Array.isArray(data?.message)) return data.message.join(', ');
    if (typeof data?.message === 'string') return data.message;
    return error.message;
  }
  if (error instanceof Error) return error.message;
  return 'Произошла ошибка';
}

// Auth
export const authApi = {
  login: (email: string, password: string) =>
    api.post<AuthResponse>('/auth/login', { email, password }),
  register: (email: string, password: string, fullName: string) =>
    api.post<AuthResponse>('/auth/register', { email, password, fullName }),
};

// Tours
export const toursApi = {
  list: () => api.get<Tour[]>('/tours'),
  get: (id: string) => api.get<Tour>(`/tours/${id}`),
  search: (term: string, filter?: TourFilter) => {
    const params = new URLSearchParams();
    filter?.categoryIds?.forEach((id) => params.append('categoryIds', id));
    if (filter?.minPrice) params.set('minPrice', filter.minPrice);
    if (filter?.maxPrice) params.set('maxPrice', filter.maxPrice);
    if (filter?.rangeDates?.start) {
      params.set('rangeDates[start]', filter.rangeDates.start);
    }
    if (filter?.rangeDates?.end) {
      params.set('rangeDates[end]', filter.rangeDates.end);
    }
    const qs = params.toString();
    return api.get<Tour[]>(
      `/tours/search/${encodeURIComponent(term)}${qs ? `?${qs}` : ''}`,
    );
  },
  create: (data: Record<string, unknown>) => api.post<Tour>('/tours', data),
  update: (id: string, data: Record<string, unknown>) =>
    api.patch<Tour>(`/tours/${id}`, data),
  remove: (id: string) => api.delete(`/tours/${id}`),
};

// Categories
export const categoriesApi = {
  list: () => api.get<Category[]>('/categories'),
  create: (title: string) => api.post<Category>('/categories', { title }),
  update: (id: string, title: string) =>
    api.patch<Category>(`/categories/${id}`, { title }),
  remove: (id: string) => api.delete(`/categories/${id}`),
};

// Providers
export const providersApi = {
  list: () => api.get<Provider[]>('/providers'),
  get: (id: string) => api.get<Provider>(`/providers/${id}`),
  create: (data: Partial<Provider>) => api.post<Provider>('/providers', data),
  update: (id: string, data: Partial<Provider>) =>
    api.patch<Provider>(`/providers/${id}`, data),
  remove: (id: string) => api.delete(`/providers/${id}`),
};

// Bookings
export const bookingsApi = {
  my: () => api.get<Booking[]>('/bookings/my'),
  list: () => api.get<Booking[]>('/bookings'),
  filter: (filter: BookingFilter) =>
    api.get<Booking[]>('/bookings/filter', { params: filter }),
  book: (tourId: string) => api.post<Booking>(`/bookings/tour/${tourId}`),
  update: (id: string, data: { status?: string }) =>
    api.patch<Booking>(`/bookings/${id}`, data),
  remove: (id: string) => api.delete(`/bookings/${id}`),
};

// Reviews
export const reviewsApi = {
  byTour: (tourId: string, order: 'asc' | 'desc' = 'desc') =>
    api.get<Review[]>(`/reviews/tour/${tourId}/${order}`),
  list: () => api.get<Review[]>('/reviews'),
  write: (data: { tourId: string; rating: number; comment: string }) =>
    api.post<Review>('/reviews/write', data),
  remove: (id: string) => api.delete(`/reviews/${id}`),
};

// Users
export const usersApi = {
  get: (id: string) => api.get<User>(`/users/${id}`),
  editProfile: (data: {
    fullName: string;
    password: string;
    avatarUrl?: string;
  }) => api.patch<User>('/users/profile', data),
};

// Files
export const filesApi = {
  upload: (file: File) => {
    const form = new FormData();
    form.append('file', file);
    return api.post<{ fileName: string }>('/files/upload', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};
