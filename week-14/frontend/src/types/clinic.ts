export interface ApiResponse<T> {
  success: boolean;
  message: string;
  code: number;
  data: T;
  errors?: Record<string, string[] | string> | null;
}

export type UserRole = 'user' | 'admin';

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
}

export interface LoginResult {
  token: string;
  user: AuthUser;
}

export type AppointmentStatus = 'pending' | 'confirmed' | 'cancelled';

export interface Appointment {
  id: number;
  user_id: number;
  user_name: string | null;
  user_email: string | null;
  doctor_id: number | null;
  doctor_name: string | null;
  service_id: number | null;
  service_name: string | null;
  appointment_date: string;
  time_slot: string;
  notes: string | null;
  status: AppointmentStatus;
  status_label: string;
  created_at: string;
}

export interface AppointmentPayload {
  doctor_id: number;
  service_id: number;
  appointment_date: string;
  time_slot: string;
  notes?: string;
}

export interface Slide {
  id: number;
  eyebrow: string;
  title: string;
  description: string;
  image: string;
  image_alt: string | null;
  badge: string | null;
  action: string;
  target: string;
  created_at: string;
  updated_at: string;
}

export type DoctorStatus = 'available' | 'unavailable';

export interface Doctor {
  id: number;
  name: string;
  specialty: string;
  patients: string;
  status: DoctorStatus;
  status_label: string;
  badge_class: string;
  image: string;
  created_at: string;
  updated_at: string;
}

export interface DoctorPayload {
  name: string;
  specialty: string;
  patients?: string;
  status: DoctorStatus;
  image?: string;
}

export type ServiceStatus = 'available' | 'limited' | 'unavailable';

export interface Service {
  id: number;
  name: string;
  description: string;
  status: ServiceStatus;
  status_label: string;
  badge_class: string;
  image: string;
  created_at: string;
  updated_at: string;
}

export interface ServicePayload {
  name: string;
  description: string;
  status: ServiceStatus;
  image?: string;
}

export interface Program {
  id: number;
  nama: string;
  deskripsi: string | null;
  image: string | null;
  image_url: string | null;
  created_at: string;
  updated_at: string;
}
