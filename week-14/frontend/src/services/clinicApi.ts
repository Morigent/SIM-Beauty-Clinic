import type {
  ApiResponse,
  Appointment,
  AppointmentPayload,
  AppointmentStatus,
  AuthUser,
  Doctor,
  DoctorPayload,
  LoginResult,
  Program,
  Service,
  ServicePayload,
  Slide,
} from '../types/clinic';

const DEFAULT_API_BASE_URL = import.meta.env.VITE_API_BASE_URL?.trim() || 'http://localhost:8000';
const configuredBase = import.meta.env.VITE_API_BASE_URL?.trim();
const API_BASE_URL = (
  configuredBase && configuredBase.length > 0 ? configuredBase : DEFAULT_API_BASE_URL
).replace(/\/$/, '');

const AUTH_TOKEN_KEY = 'clinic_auth_token';

export type ValidationErrors = Record<string, string[]>;

export interface ProgramUpdatePayload {
  nama: string;
  deskripsi?: string;
  image?: File | null;
}

export class ApiRequestError extends Error {
  readonly status: number;
  readonly errors: ValidationErrors;

  constructor(message: string, status: number, errors: ValidationErrors = {}) {
    super(message);
    this.name = 'ApiRequestError';
    this.status = status;
    this.errors = errors;
  }

  get allMessages(): string[] {
    const msgs = Object.values(this.errors).flat().filter(Boolean);
    return msgs.length > 0 ? msgs : [this.message];
  }
}

function normalizeErrors(raw?: Record<string, string[] | string> | null): ValidationErrors {
  if (!raw) return {};
  const result: ValidationErrors = {};
  for (const [key, val] of Object.entries(raw)) {
    result[key] = Array.isArray(val) ? val : [val];
  }
  return result;
}

export function getStoredAuthToken(): string | null {
  try {
    return window.localStorage.getItem(AUTH_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setStoredAuthToken(token: string | null): void {
  try {
    if (token) {
      window.localStorage.setItem(AUTH_TOKEN_KEY, token);
    } else {
      window.localStorage.removeItem(AUTH_TOKEN_KEY);
    }
  } catch {
    // Storage can be unavailable in private/restricted browsing modes.
  }
}

export function buildApiUrl(path: string): string {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${API_BASE_URL}${normalized}`;
}

export function resolveMediaUrl(path?: string | null, fallback = '/assets/section.jpg'): string {
  if (!path) {
    return fallback;
  }
  if (path.startsWith('http://') || path.startsWith('https://')) {
    return path;
  }
  const clean = path.replace(/^\/+/, '');
  if (clean.startsWith('programs/')) {
    return buildApiUrl(`/storage/${clean}`);
  }
  if (clean.startsWith('assets/')) {
    return `/${clean}`;
  }
  return buildApiUrl(`/${clean}`);
}

async function parseJsonSafe<T>(res: Response): Promise<T | null> {
  const text = await res.text();
  if (!text) return null;
  try {
    return JSON.parse(text) as T;
  } catch {
    return null;
  }
}

async function requestJson<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getStoredAuthToken();
  const res = await fetch(buildApiUrl(path), {
    ...init,
    headers: {
      Accept: 'application/json',
      ...(init.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init.headers,
    },
  });

  const payload = await parseJsonSafe<ApiResponse<T>>(res);
  if (!res.ok || !payload?.success) {
    throw new ApiRequestError(
      payload?.message ?? `Permintaan gagal (HTTP ${res.status}).`,
      res.status,
      normalizeErrors(payload?.errors),
    );
  }

  return payload.data;
}

export const clinicApi = {
  login: (email: string, password: string) =>
    requestJson<LoginResult>('/api/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  register: (name: string, email: string, password: string, passwordConfirmation: string) =>
    requestJson<LoginResult>('/api/register', {
      method: 'POST',
      body: JSON.stringify({
        name,
        email,
        password,
        password_confirmation: passwordConfirmation,
      }),
    }),
  me: () => requestJson<AuthUser>('/api/me'),
  logout: () => requestJson<null>('/api/logout', { method: 'POST' }),

  getAppointments: () => requestJson<Appointment[]>('/api/appointments'),
  createAppointment: (payload: AppointmentPayload) =>
    requestJson<Appointment>('/api/appointments', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateAppointmentStatus: (id: number, status: AppointmentStatus) =>
    requestJson<Appointment>(`/api/appointments/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
  deleteAppointment: (id: number) =>
    requestJson<{ deleted_id: number }>(`/api/appointments/${id}`, {
      method: 'DELETE',
    }),

  getSlides: () => requestJson<Slide[]>('/api/slides'),

  getDoctors: () => requestJson<Doctor[]>('/api/doctors'),
  createDoctor: (payload: DoctorPayload) =>
    requestJson<Doctor>('/api/doctors', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateDoctor: (id: number, payload: DoctorPayload) =>
    requestJson<Doctor>(`/api/doctors/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  deleteDoctor: (id: number) =>
    requestJson<{ deleted_id: number }>(`/api/doctors/${id}`, {
      method: 'DELETE',
    }),

  getServices: () => requestJson<Service[]>('/api/services'),
  createService: (payload: ServicePayload) =>
    requestJson<Service>('/api/services', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateService: (id: number, payload: ServicePayload) =>
    requestJson<Service>(`/api/services/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  deleteService: (id: number) =>
    requestJson<{ deleted_id: number }>(`/api/services/${id}`, {
      method: 'DELETE',
    }),

  getPrograms: () => requestJson<Program[]>('/api/programs'),
  uploadProgram: (formData: FormData) =>
    requestJson<Program>('/api/programs', {
      method: 'POST',
      body: formData,
    }),
  updateProgram: (id: number, payload: ProgramUpdatePayload) => {
    if (payload.image) {
      const formData = new FormData();
      formData.append('_method', 'PUT');
      formData.append('nama', payload.nama);
      formData.append('deskripsi', payload.deskripsi ?? '');
      formData.append('image', payload.image);
      return requestJson<Program>(`/api/programs/${id}`, {
        method: 'POST',
        body: formData,
      });
    }

    return requestJson<Program>(`/api/programs/${id}`, {
      method: 'PUT',
      body: JSON.stringify({
        nama: payload.nama,
        deskripsi: payload.deskripsi ?? '',
      }),
    });
  },
  deleteProgram: (id: number) =>
    requestJson<{ deleted_id: number }>(`/api/programs/${id}`, {
      method: 'DELETE',
    }),
};
