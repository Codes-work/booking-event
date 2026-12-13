// Small fetch wrapper around the backend REST API.
// Requests go to /api/... and are proxied to the Express server by Vite.

export type EventItem = {
  id: number;
  code: string;
  name: string;
  venue: string;
  category: string;
  date_time: string;
  price: number;
  seats_available: number;
};

// The exact field names returned by GET /api/bookings/me depend on the
// backend query, so event details are read defensively.
export type BookingItem = {
  id: number;
  event_id?: number;
  tickets: number;
  total_price: number;
  status: string;
  booked_at?: string;
  event_name?: string;
  name?: string;
  venue?: string;
  date_time?: string;
};

export type Session = { token: string; userId: number; role: string };

const TOKEN_KEY = 'event-booking-token';

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export function getToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function saveToken(token: string) {
  try {
    localStorage.setItem(TOKEN_KEY, token);
  } catch {
    /* storage unavailable: user simply has to log in again later */
  }
}

export function clearToken() {
  try {
    localStorage.removeItem(TOKEN_KEY);
  } catch {
    /* ignore */
  }
}

/** Reads { userId, role } from the JWT payload. Display only: the server still verifies every request. */
export function sessionFromToken(token: string | null): Session | null {
  if (!token) return null;
  try {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const data = JSON.parse(atob(payload));
    return { token, userId: data.userId, role: data.role };
  } catch {
    return null;
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(path, { ...options, headers });
  let body: any = null;
  try {
    body = await res.json();
  } catch {
    /* empty or non-JSON body */
  }
  if (!res.ok) {
    throw new ApiError(body?.error ?? `Request failed (${res.status})`, res.status);
  }
  return body as T;
}

export const api = {
  register: (name: string, email: string, password: string) =>
    request<{ message: string }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    }),

  login: (email: string, password: string) =>
    request<{ message: string; token: string }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  listEvents: () => request<{ events: EventItem[] }>('/api/events'),

  createEvent: (event: Omit<EventItem, 'id'>) =>
    request<{ message: string }>('/api/events', {
      method: 'POST',
      body: JSON.stringify(event),
    }),

  book: (eventId: number, tickets: number) =>
    request<{ message: string; bookingId: number }>(`/api/events/${eventId}/book`, {
      method: 'POST',
      body: JSON.stringify({ tickets }),
    }),

  myBookings: () => request<{ bookings: BookingItem[] }>('/api/bookings/me'),

  cancelBooking: (bookingId: number) =>
    request<{ message?: string }>(`/api/bookings/${bookingId}/cancel`, { method: 'POST' }),
};

export const formatPrice = (n: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);

export const formatDate = (iso?: string) =>
  iso
    ? new Date(iso).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })
    : 'Date unavailable';
