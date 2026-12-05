// Barrel re-export of domain Supabase API modules to keep callers concise.
export type {
  AdminAppointment,
  AdminDashboardData,
  Appointment,
  AppointmentStatus,
  AuthSession,
  Clinic,
  Doctor,
  DoctorImageSource,
  LandingService,
  LandingTestimonial,
  NearestClinic,
  Profile,
  ProfileDraft,
  QuoteItem,
  Treatment,
  UserRole,
} from "./api/types";
export { formatClinicHours, formatIdr } from "./api/formatters";
export { signIn, signOut, signUp, useAuthSession } from "./api/authApi";
export { loadProfile, saveProfile } from "./api/profileApi";
export {
  findNearestClinics,
  loadCatalog,
  loadLandingContent,
  loadPrimaryClinic,
  loadQuotes,
} from "./api/catalogApi";
export {
  cancelAppointment,
  createAppointment,
  loadBookedSlots,
  loadDoctorScheduleSlots,
  loadUpcomingAppointment,
} from "./api/bookingApi";
export { loadAdminDashboard, updateAppointmentStatus } from "./api/adminApi";
