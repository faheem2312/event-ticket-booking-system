import {
  AuthResponse,
  BookingItem,
  EventItem,
  EventPayload,
  EventSearchFilters,
  EventSuggestions,
  User,
} from '../types';

const TOKEN_STORAGE_KEY = 'vita_jwt_token';
const API_BASE = import.meta.env.VITE_API_URL
  ? `${import.meta.env.VITE_API_URL.replace(/\/$/, '')}/api`
  : '/api';

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setStoredToken(token: string | null): void {
  if (token) {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers = new Headers(options.headers);
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || `Request failed with status ${response.status}`);
  }
  return data as T;
}

export const api = {
  register(payload: { name: string; email: string; password: string }): Promise<AuthResponse> {
    return request<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  login(payload: { email: string; password: string }): Promise<AuthResponse> {
    return request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  getMe(): Promise<{ user: User }> {
    return request<{ user: User }>('/auth/me');
  },

  listEvents(includePast = false): Promise<{ events: EventItem[] }> {
    const query = includePast ? '?includePast=true' : '';
    return request<{ events: EventItem[] }>(`/events${query}`);
  },

  searchEvents(filters: EventSearchFilters): Promise<{ events: EventItem[] }> {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value.trim() !== '') {
        params.set(key, value.trim());
      }
    });
    const qs = params.toString();
    return request<{ events: EventItem[] }>(qs ? `/events/search?${qs}` : '/events');
  },

  getEventSuggestions(q?: string, city?: string): Promise<EventSuggestions> {
    const params = new URLSearchParams();
    if (q && q.trim()) params.set('q', q.trim());
    if (city && city.trim()) params.set('city', city.trim());
    const qs = params.toString();
    return request<EventSuggestions>(qs ? `/events/suggestions?${qs}` : '/events/suggestions');
  },

  createEvent(payload: EventPayload): Promise<{ event: EventItem }> {
    return request<{ event: EventItem }>('/events', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  updateEvent(id: string, payload: Partial<EventPayload>): Promise<{ event: EventItem }> {
    return request<{ event: EventItem }>(`/events/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  deleteEvent(id: string): Promise<{ message: string }> {
    return request<{ message: string }>(`/events/${id}`, {
      method: 'DELETE',
    });
  },

  addSeats(id: string, seats: number): Promise<{ event: EventItem }> {
    return request<{ event: EventItem }>(`/events/${id}/add-seats`, {
      method: 'POST',
      body: JSON.stringify({ seats }),
    });
  },

  bookTickets(eventId: string, tickets: number): Promise<{ booking: BookingItem }> {
    return request<{ booking: BookingItem }>(`/events/${eventId}/book`, {
      method: 'POST',
      body: JSON.stringify({ tickets }),
    });
  },

  getMyBookings(): Promise<{ bookings: BookingItem[] }> {
    return request<{ bookings: BookingItem[] }>('/bookings/me');
  },

  cancelBooking(bookingId: string): Promise<{ booking: BookingItem }> {
    return request<{ booking: BookingItem }>(`/bookings/${bookingId}/cancel`, {
      method: 'POST',
    });
  },
};
