import type { MaterialDesignIconsIconName } from "@react-native-vector-icons/material-design-icons";
import type { ImageSource } from "expo-image";
import { useMemo } from "react";
import { supabase, useSession } from "./supabase";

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

const TREATMENT_ICONS: Record<string, MaterialDesignIconsIconName> = {
  hydrafacial: "spa",
  microneedling: "needle",
  "chemical-peel": "bottle-tonic",
  dermaplaning: "content-cut",
  botox: "needle",
};

const DOCTOR_IMAGES: Record<string, DoctorImageSource> = {
  ava: require("../../assets/Doctor/q4-hero-lena.webp"),
  noah: require("../../assets/Doctor/2a125c7aa0d47538b857291fa0901286.jpg"),
  mia: require("../../assets/Doctor/beautiful-young-female-doctor-looking-camera-office_1301-7807.avif"),
  liam: require("../../assets/Doctor/images (1).jpg"),
  sora: require("../../assets/Doctor/images.jpg"),
};

export function formatIdr(amount: number): string {
  return `Rp ${Math.round(amount)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".")}`;
}

export const LANDING_SERVICES: LandingService[] = [
  { id: "1", label: "Facial Treatment", emoji: "✨" },
  { id: "2", label: "Skin Brightening", emoji: "🌟" },
  { id: "3", label: "Anti-Aging", emoji: "🌿" },
  { id: "4", label: "Acne Therapy", emoji: "💧" },
  { id: "5", label: "Laser Therapy", emoji: "🔬" },
  { id: "6", label: "Body Sculpting", emoji: "💆" },
];

export const LANDING_TESTIMONIALS: LandingTestimonial[] = [
  {
    id: "1",
    name: "Amelia R.",
    service: "Facial Treatment",
    initials: "AR",
    rating: 5,
    text: "Absolutely transformed my skin. The team was professional, gentle, and truly understood my needs. I left glowing!",
  },
  {
    id: "2",
    name: "Sofia M.",
    service: "Skin Brightening",
    initials: "SM",
    rating: 5,
    text: "I've tried many clinics before but LuxeDerm is on another level. My complexion has never looked this even and radiant.",
  },
  {
    id: "3",
    name: "Yuna K.",
    service: "Anti-Aging Therapy",
    initials: "YK",
    rating: 5,
    text: "After just three sessions I noticed a visible difference. Friends keep asking what my secret is — it's LuxeDerm!",
  },
  {
    id: "4",
    name: "Clara B.",
    service: "Acne Therapy",
    initials: "CB",
    rating: 4,
    text: "Finally found a solution that works for my stubborn acne. Kind staff and a calming environment. Highly recommend.",
  },
  {
    id: "5",
    name: "Nadia L.",
    service: "Laser Therapy",
    initials: "NL",
    rating: 5,
    text: "Painless, quick, and incredibly effective. The results speak for themselves — smooth skin I never thought possible.",
  },
];

export const TREATMENTS: Treatment[] = [
  {
    id: "hydrafacial",
    name: "HydraFacial",
    icon: "spa",
    duration: "45 min",
    price: formatIdr(1_920_000),
    description:
      "Deep cleanse, exfoliation, and hydration in one treatment for an instant glow.",
  },
  {
    id: "microneedling",
    name: "Microneedling",
    icon: "needle",
    duration: "60 min",
    price: formatIdr(2_880_000),
    description:
      "Fine needles stimulate collagen to smooth texture, scars, and fine lines.",
  },
  {
    id: "chemical-peel",
    name: "Chemical Peel",
    icon: "bottle-tonic",
    duration: "30 min",
    price: formatIdr(1_440_000),
    description:
      "A gentle acid solution resurfaces skin, improving tone and clarity.",
  },
  {
    id: "dermaplaning",
    name: "Dermaplaning",
    icon: "content-cut",
    duration: "30 min",
    price: formatIdr(1_120_000),
    description:
      "Removes dead skin and fine vellus hair for a smooth, radiant surface.",
  },
  {
    id: "botox",
    name: "Botox",
    icon: "needle",
    duration: "20 min",
    price: formatIdr(4_000_000),
    description:
      "Relaxes targeted muscles to soften expression lines and wrinkles.",
  },
];

export const DOCTORS: Doctor[] = [
  {
    id: "ava",
    name: "Dr. Ava Chen",
    specialty: "Facial aesthetics",
    treatmentIds: ["hydrafacial", "dermaplaning", "chemical-peel"],
    image: DOCTOR_IMAGES.ava,
    about:
      "Ava pairs gentle exfoliation with deep hydration to bring out skin's natural glow without overdoing it.",
  },
  {
    id: "noah",
    name: "Dr. Noah Patel",
    specialty: "Cosmetic dermatology",
    treatmentIds: ["microneedling", "botox"],
    image: DOCTOR_IMAGES.noah,
    about:
      "Noah focuses on texture and tone, using collagen-stimulating and muscle-relaxing treatments for a refreshed look.",
  },
  {
    id: "mia",
    name: "Dr. Mia Rossi",
    specialty: "Skin rejuvenation",
    treatmentIds: ["chemical-peel", "hydrafacial", "botox"],
    image: DOCTOR_IMAGES.mia,
    about:
      "Mia blends resurfacing peels with hydrating facials, tailoring each step to sensitive and combination skin.",
  },
  {
    id: "liam",
    name: "Dr. Liam Kim",
    specialty: "Dermatologic surgery",
    treatmentIds: ["microneedling", "dermaplaning", "hydrafacial"],
    image: DOCTOR_IMAGES.liam,
    about:
      "Liam handles precise, low-downtime procedures and pairs them with surface smoothing for an even result.",
  },
  {
    id: "sora",
    name: "Dr. Sora Tan",
    specialty: "Laser therapy",
    treatmentIds: [],
    image: DOCTOR_IMAGES.sora,
    about:
      "Sora specialises in energy-based treatments for pigmentation, redness, and scarring, guided by skin-type analysis.",
  },
];

export const TIME_SLOTS = ["09:00", "10:30", "12:00", "13:30", "15:00", "16:30"];

// GoTrue reports failures by code; these are the ones the sign-in screen can
// actually reach. Anything else falls through to the server message.
const AUTH_ERRORS: Record<string, string> = {
  invalid_credentials: "Wrong email or password.",
  email_not_confirmed:
    "Confirm your email address before logging in. Check your inbox.",
  user_already_exists: "An account with this email already exists. Log in instead.",
  weak_password: "Choose a password with at least 6 characters.",
  over_email_send_rate_limit:
    "Too many emails were sent. Try again in a few minutes.",
  over_request_rate_limit: "Too many attempts. Try again in a few minutes.",
};

/**
 * Backend-agnostic session hook so screens never depend directly on the
 * underlying auth SDK's Session shape (simplifies migrating to Laravel later).
 */
export function useAuthSession(): AuthSession | null | undefined {
  const session = useSession();
  const userId = session?.user.id ?? null;
  const email = session?.user.email ?? null;
  const isLoading = session === undefined;

  return useMemo(() => {
    if (isLoading) return undefined;
    if (!userId) return null;
    return { userId, email };
  }, [isLoading, userId, email]);
}

/** Signs in with email/password and returns the user's role on success. */
export async function signIn(
  email: string,
  password: string,
): Promise<{ error: string | null; role: UserRole | null }> {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  });
  if (error) {
    return {
      error: AUTH_ERRORS[error.code ?? ""] ?? error.message,
      role: null,
    };
  }
  const userId = data.user?.id;
  if (!userId) return { error: null, role: null };

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", userId)
    .maybeSingle();

  return {
    error: null,
    role: (profile?.role as UserRole | undefined) ?? "patient",
  };
}

export async function signUp(
  name: string,
  email: string,
  password: string,
): Promise<{ error: string | null; needsConfirmation: boolean }> {
  const { data, error } = await supabase.auth.signUp({
    email: email.trim(),
    password,
    options: { data: { full_name: name.trim() } },
  });
  if (error) {
    return {
      error: AUTH_ERRORS[error.code ?? ""] ?? error.message,
      needsConfirmation: false,
    };
  }
  // Email confirmation is enabled on this project: no session arrives until
  // the address is verified.
  return { error: null, needsConfirmation: data.session === null };
}

export async function signOut(): Promise<void> {
  await supabase.auth.signOut();
}

export async function loadProfile(): Promise<Profile | null> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const [profileRes, detailsRes] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, role, full_name, phone, dob, address")
      .eq("id", user.id)
      .maybeSingle(),
    supabase
      .from("patient_details")
      .select("allergies, medical_history, emergency_name, emergency_phone")
      .eq("patient_id", user.id)
      .maybeSingle(),
  ]);

  if (profileRes.error) throw new Error(profileRes.error.message);
  if (detailsRes.error) throw new Error(detailsRes.error.message);
  if (!profileRes.data) return null;

  return {
    id: profileRes.data.id,
    role: profileRes.data.role,
    fullName: profileRes.data.full_name,
    phone: profileRes.data.phone,
    dob: profileRes.data.dob,
    address: profileRes.data.address,
    allergies: detailsRes.data?.allergies ?? [],
    medicalHistory: detailsRes.data?.medical_history ?? null,
    emergencyName: detailsRes.data?.emergency_name ?? null,
    emergencyPhone: detailsRes.data?.emergency_phone ?? null,
  };
}

export async function saveProfile(draft: ProfileDraft): Promise<string | null> {
  const fullName = draft.fullName.trim();
  if (!fullName) return "Full name is required.";

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return "Log in to save your profile.";

  const allergies = draft.allergies
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

  const [profileRes, detailsRes] = await Promise.all([
    supabase
      .from("profiles")
      .update({
        full_name: fullName,
        phone: draft.phone.trim() || null,
        dob: draft.dob.trim() || null,
        address: draft.address.trim() || null,
      })
      .eq("id", user.id)
      .select("id")
      .single(),
    supabase.from("patient_details").upsert(
      {
        patient_id: user.id,
        allergies,
        medical_history: draft.medicalHistory.trim() || null,
        emergency_name: draft.emergencyName.trim() || null,
        emergency_phone: draft.emergencyPhone.trim() || null,
      },
      { onConflict: "patient_id" },
    ),
  ]);

  const error = profileRes.error ?? detailsRes.error;
  if (!error) return null;
  if (error.code === "22007" || error.code === "22008") {
    return "Enter the date of birth as YYYY-MM-DD.";
  }
  return error.message;
}

type DoctorCatalogRow = {
  slug: string;
  full_name: string;
  specialty: string;
  bio: string | null;
  avatar_path: string | null;
  treatment_slugs: string[] | null;
};

type TreatmentCatalogRow = {
  slug: string;
  name: string;
  description: string | null;
  duration_min: number;
  price_idr: number;
};

function resolveDoctorImage(
  slug: string,
  avatarPath: string | null,
): DoctorImageSource {
  if (avatarPath && /^https?:\/\//i.test(avatarPath)) {
    return { uri: avatarPath };
  }
  return DOCTOR_IMAGES[slug] ?? DOCTOR_IMAGES.ava;
}

/** Loads active doctors and treatments from the backend with local fallback. */
export async function loadCatalog(): Promise<{
  doctors: Doctor[];
  treatments: Treatment[];
}> {
  const [doctorsRes, treatmentsRes] = await Promise.all([
    supabase.rpc("list_doctors").returns<DoctorCatalogRow[]>(),
    supabase
      .from("treatments")
      .select("slug, name, description, duration_min, price_idr")
      .eq("is_active", true)
      .order("name")
      .returns<TreatmentCatalogRow[]>(),
  ]);

  const doctors: Doctor[] =
    !doctorsRes.error && doctorsRes.data && doctorsRes.data.length > 0
      ? doctorsRes.data.map((row) => ({
          id: row.slug,
          name: row.full_name,
          specialty: row.specialty,
          treatmentIds: row.treatment_slugs ?? [],
          image: resolveDoctorImage(row.slug, row.avatar_path),
          about: row.bio ?? "",
        }))
      : DOCTORS;

  const treatments: Treatment[] =
    !treatmentsRes.error && treatmentsRes.data && treatmentsRes.data.length > 0
      ? treatmentsRes.data.map((row) => ({
          id: row.slug,
          name: row.name,
          icon: TREATMENT_ICONS[row.slug] ?? "spa",
          duration: `${row.duration_min} min`,
          price: formatIdr(row.price_idr),
          description: row.description ?? "",
        }))
      : TREATMENTS;

  return { doctors, treatments };
}

type SiteContentRow = {
  kind: "service" | "testimonial" | "gallery" | "article";
  payload: unknown;
};

/** Loads published landing services and testimonials with local fallback. */
export async function loadLandingContent(): Promise<{
  services: LandingService[];
  testimonials: LandingTestimonial[];
}> {
  const { data, error } = await supabase
    .from("site_content")
    .select("kind, payload")
    .eq("is_published", true)
    .in("kind", ["service", "testimonial"])
    .order("sort_order")
    .returns<SiteContentRow[]>();

  if (error || !data || data.length === 0) {
    return {
      services: LANDING_SERVICES,
      testimonials: LANDING_TESTIMONIALS,
    };
  }

  const services = data
    .filter((row) => row.kind === "service")
    .map((row) => row.payload as LandingService);
  const testimonials = data
    .filter((row) => row.kind === "testimonial")
    .map((row) => row.payload as LandingTestimonial);

  return {
    services: services.length > 0 ? services : LANDING_SERVICES,
    testimonials: testimonials.length > 0 ? testimonials : LANDING_TESTIMONIALS,
  };
}

/** Returns local "HH:mm" strings already booked for a doctor on `date`. */
export async function loadBookedSlots(
  doctorSlug: string,
  date: Date,
): Promise<string[]> {
  const rangeStart = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
    0,
    0,
    0,
    0,
  );
  const rangeEnd = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate() + 1,
    0,
    0,
    0,
    0,
  );

  const { data, error } = await supabase
    .rpc("list_booked_slots", {
      p_doctor_slug: doctorSlug,
      p_range_start: rangeStart.toISOString(),
      p_range_end: rangeEnd.toISOString(),
    })
    .returns<{ starts_at: string }[]>();

  if (error || !data) return [];

  return data.map((row) => {
    const d = new Date(row.starts_at);
    return `${String(d.getHours()).padStart(2, "0")}:${String(
      d.getMinutes(),
    ).padStart(2, "0")}`;
  });
}

type UpcomingRow = {
  id: string;
  starts_at: string;
  status: AppointmentStatus;
  // Many-to-one embeds arrive as objects, but the untyped client infers arrays.
  doctor: { slug: string };
  treatment: { slug: string };
};

export async function loadUpcomingAppointment(): Promise<Appointment | null> {
  const { data, error } = await supabase
    .from("appointments")
    .select(
      "id, starts_at, status, doctor:doctor_profiles(slug), treatment:treatments(slug)",
    )
    .in("status", ["pending", "confirmed"])
    .gte("starts_at", new Date().toISOString())
    .order("starts_at")
    .limit(1)
    .returns<UpcomingRow[]>();
  if (error) throw new Error(error.message);
  const row = data?.[0];
  if (!row) return null;
  return {
    id: row.id,
    doctorId: row.doctor.slug,
    treatmentId: row.treatment.slug,
    startsAt: row.starts_at,
    status: row.status,
  };
}

/** Resolves to null on success, or a message to show the user. */
export async function createAppointment(
  doctorId: string,
  treatmentId: string,
  startsAt: Date,
): Promise<string | null> {
  const [doctor, treatment, session] = await Promise.all([
    supabase
      .from("doctor_profiles")
      .select("doctor_id")
      .eq("slug", doctorId)
      .maybeSingle(),
    supabase
      .from("treatments")
      .select("id, duration_min")
      .eq("slug", treatmentId)
      .maybeSingle(),
    supabase.auth.getUser(),
  ]);
  if (doctor.error) return doctor.error.message;
  if (treatment.error) return treatment.error.message;
  if (!doctor.data || !treatment.data) {
    return "This doctor or treatment is no longer available.";
  }
  if (!session.data.user) return "Log in to book an appointment.";

  const { error } = await supabase.from("appointments").insert({
    patient_id: session.data.user.id,
    doctor_id: doctor.data.doctor_id,
    treatment_id: treatment.data.id,
    starts_at: startsAt.toISOString(),
    ends_at: new Date(
      startsAt.getTime() + treatment.data.duration_min * 60_000,
    ).toISOString(),
  });
  if (!error) return null;
  // NFR-06: the partial unique index owns conflict detection.
  return error.code === "23505"
    ? "That slot was just booked by someone else. Pick another time."
    : error.message;
}

/** Resolves to null on success, or a message to show the user. */
export async function cancelAppointment(id: string): Promise<string | null> {
  const { error } = await supabase
    .from("appointments")
    .update({ status: "cancelled" })
    .eq("id", id);
  return error ? error.message : null;
}

type AdminAppointmentRow = {
  id: string;
  patient_name: string;
  doctor_name: string;
  treatment_name: string;
  starts_at: string;
  status: AppointmentStatus;
};

export async function loadAdminDashboard(): Promise<AdminDashboardData> {
  const [bookingsRes, clientsRes, servicesRes, recentRes] = await Promise.all([
    supabase.from("appointments").select("id", { count: "exact", head: true }),
    supabase
      .from("profiles")
      .select("id", { count: "exact", head: true })
      .eq("role", "patient"),
    supabase
      .from("treatments")
      .select("id", { count: "exact", head: true })
      .eq("is_active", true),
    supabase
      .rpc("admin_list_appointments", { p_limit: 15 })
      .returns<AdminAppointmentRow[]>(),
  ]);

  const err =
    bookingsRes.error ?? clientsRes.error ?? servicesRes.error ?? recentRes.error;
  if (err) throw new Error(err.message);

  return {
    bookingsCount: bookingsRes.count ?? 0,
    clientsCount: clientsRes.count ?? 0,
    servicesCount: servicesRes.count ?? 0,
    recentAppointments: (recentRes.data ?? []).map((row) => ({
      id: row.id,
      patientName: row.patient_name,
      doctorName: row.doctor_name,
      treatmentName: row.treatment_name,
      startsAt: row.starts_at,
      status: row.status,
    })),
  };
}

export async function updateAppointmentStatus(
  id: string,
  status: AppointmentStatus,
): Promise<string | null> {
  const { error } = await supabase
    .from("appointments")
    .update({ status })
    .eq("id", id);
  return error ? error.message : null;
}
