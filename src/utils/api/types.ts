import type { MaterialDesignIconsIconName } from "@react-native-vector-icons/material-design-icons";
import type { ImageSource } from "expo-image";

export type UserRole = "patient" | "employee" | "doctor" | "admin";

export type AppointmentStatus =
  | "pending"
  | "confirmed"
  | "completed"
  | "cancelled"
  | "no_show";

export interface AuthSession {
  userId: string;
  email: string | null;
}

export interface Profile {
  id: string;
  role: UserRole;
  fullName: string;
  phone: string | null;
  dob: string | null;
  address: string | null;
  allergies: string[];
  medicalHistory: string | null;
  emergencyName: string | null;
  emergencyPhone: string | null;
}

export interface ProfileDraft {
  fullName: string;
  phone: string;
  dob: string;
  address: string;
  allergies: string;
  medicalHistory: string;
  emergencyName: string;
  emergencyPhone: string;
}

export interface Appointment {
  id: string;
  doctorId: string;
  treatmentId: string;
  startsAt: string;
  status: AppointmentStatus;
}

export interface Treatment {
  id: string;
  name: string;
  icon: MaterialDesignIconsIconName;
  duration: string;
  price: string;
  description: string;
}

export type DoctorImageSource = ImageSource | number;

export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  treatmentIds: string[];
  image: DoctorImageSource;
  about: string;
}

export interface LandingService {
  id: string;
  label: string;
  emoji: string;
}

export interface LandingTestimonial {
  id: string;
  name: string;
  service: string;
  initials: string;
  rating: number;
  text: string;
}

export interface AdminAppointment {
  id: string;
  patientName: string;
  doctorName: string;
  treatmentName: string;
  startsAt: string;
  status: AppointmentStatus;
}

export interface AdminDashboardData {
  bookingsCount: number;
  clientsCount: number;
  servicesCount: number;
  recentAppointments: AdminAppointment[];
}

export interface Clinic {
  id: string;
  slug: string;
  name: string;
  address: string;
  cityLabel: string;
  phone: string | null;
  email: string | null;
  lat: number;
  lng: number;
  openingHours: Record<string, string[][]>;
}

export interface NearestClinic extends Clinic {
  distanceKm: number;
}

export interface QuoteItem {
  quote: string;
  author: string;
}

export interface DoctorAppointment {
  id: string;
  startsAt: string;
  endsAt: string;
  status: AppointmentStatus;
  patientId: string;
  patientName: string;
  treatmentName: string;
  recordId: string | null;
}

export interface PhotoConsent {
  id: string;
  patientId: string;
  scope: "internal_record" | "public_gallery";
  signedAt: string;
  revokedAt: string | null;
}

export interface PrescriptionItem {
  product_id?: string;
  name: string;
  dose?: string;
  frequency?: string;
  duration_days?: number;
}

export interface MedicalRecordRevision {
  id: string;
  version: number;
  diagnosis: string | null;
  notes: string | null;
  prescription: PrescriptionItem[] | null;
  followUpAt: string | null;
  needsApproval: boolean;
  createdBy: string;
  createdAt: string;
}

export type AttachmentKind = "before" | "after" | "document";

export interface MedicalRecordAttachment {
  id: string;
  storagePath: string;
  kind: AttachmentKind;
  consentId: string | null;
  capturedAt: string;
  createdBy: string;
  signedUrl: string | null;
}

export interface MedicalRecordDetail {
  revisions: MedicalRecordRevision[];
  attachments: MedicalRecordAttachment[];
  consents: PhotoConsent[];
}

export interface PatientMedicalRecordSummary {
  recordId: string | null;
  appointmentId: string;
  startsAt: string;
  status: AppointmentStatus;
  treatmentName: string;
  doctorName: string;
  diagnosis: string | null;
  notes: string | null;
  prescription: PrescriptionItem[] | null;
  followUpAt: string | null;
  needsApproval: boolean;
  hasRevision: boolean;
  revisionCreatedAt: string | null;
}
