export type Role = 'USER' | 'ADMIN';

export type BookingStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface User {
  id: string;
  email: string;
  fullName: string;
  avatarUrl: string | null;
  role: Role;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  title: string;
}

export interface Provider {
  id: string;
  name: string;
  description: string | null;
  logoUrl: string | null;
}

export interface Tour {
  id: string;
  title: string;
  description: string;
  price: string;
  location: string;
  mainImage: string;
  images: string[];
  startDate: string;
  endDate: string;
  categoryId: string;
  providerId: string;
  category?: Category;
  provider?: Provider;
}

export interface Booking {
  id: string;
  status: BookingStatus;
  createdAt: string;
  userId: string;
  tourId: string;
  user?: User;
  tour?: Tour;
}

export interface Review {
  id: string;
  rating: number;
  comment: string | null;
  createdAt: string;
  userId: string;
  tourId: string;
  user?: Pick<User, 'id' | 'fullName' | 'avatarUrl'>;
  tour?: Tour;
}

export interface AuthResponse {
  role: Role;
  token: string;
}

export interface TourFilter {
  categoryIds?: string[];
  minPrice?: string;
  maxPrice?: string;
  rangeDates?: { start?: string; end?: string };
}

export interface BookingFilter {
  status?: BookingStatus;
  startDate?: string;
  endDate?: string;
}
