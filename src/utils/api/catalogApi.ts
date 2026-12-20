import type { MaterialDesignIconsIconName } from "@react-native-vector-icons/material-design-icons";
import { supabase } from "../supabase";
import { formatIdr } from "./formatters";
import type {
  Clinic,
  Doctor,
  DoctorImageSource,
  LandingService,
  LandingTestimonial,
  NearestClinic,
  QuoteItem,
  Treatment,
} from "./types";

const TREATMENT_ICONS: Record<string, MaterialDesignIconsIconName> = {
  hydrafacial: "spa",
  microneedling: "needle",
  "chemical-peel": "bottle-tonic",
  dermaplaning: "content-cut",
  botox: "needle",
};

const DOCTOR_IMAGES: Record<string, DoctorImageSource> = {
  ava: require("../../../assets/Doctor/q4-hero-lena.webp"),
  noah: require("../../../assets/Doctor/2a125c7aa0d47538b857291fa0901286.jpg"),
  mia: require("../../../assets/Doctor/beautiful-young-female-doctor-looking-camera-office_1301-7807.avif"),
  liam: require("../../../assets/Doctor/images (1).jpg"),
  sora: require("../../../assets/Doctor/images.jpg"),
};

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

type SiteContentRow = {
  kind: "service" | "testimonial" | "gallery" | "article" | "quote";
  payload: unknown;
};

type ClinicRow = {
  id: string;
  slug: string;
  name: string;
  address: string;
  city_label: string;
  phone: string | null;
  email: string | null;
  lat: number;
  lng: number;
  opening_hours: Record<string, string[][]>;
};

type NearestClinicRow = ClinicRow & { distance_km: number };

function resolveDoctorImage(
  slug: string,
  avatarPath: string | null,
): DoctorImageSource {
  if (avatarPath && /^https?:\/\//i.test(avatarPath)) {
    return { uri: avatarPath };
  }
  return DOCTOR_IMAGES[slug] ?? DOCTOR_IMAGES.ava;
}

function mapClinicRow(row: ClinicRow): Clinic {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    address: row.address,
    cityLabel: row.city_label,
    phone: row.phone,
    email: row.email,
    lat: row.lat,
    lng: row.lng,
    openingHours: row.opening_hours ?? {},
  };
}

type DirectDoctorProfileRow = {
  slug: string;
  specialty: string;
  bio: string | null;
  avatar_path: string | null;
  profiles?: { full_name?: string | null } | { full_name?: string | null }[] | null;
  doctor_treatments?: {
    treatments?: { slug?: string | null; is_active?: boolean | null } | null;
  }[] | null;
};

function formatDoctorNameFromSlug(slug: string): string {
  const clean = slug.replace(/^dr[-_]/i, "").replace(/[-_]+/g, " ").trim();
  const titled = clean.replace(/\b\w/g, (ch) => ch.toUpperCase());
  return titled ? `Dr. ${titled}` : "LuxeDerm Specialist";
}

function isMissingSchemaObjectError(err: { code?: string; message?: string } | null): boolean {
  if (!err) return false;
  return (
    err.code === "PGRST202" ||
    err.code === "PGRST205" ||
    /schema cache|could not find the (function|table)/i.test(err.message ?? "")
  );
}

async function loadDoctorsFromTablesFallback(): Promise<DoctorCatalogRow[]> {
  const { data, error } = await supabase
    .from("doctor_profiles")
    .select(
      "slug, specialty, bio, avatar_path, profiles(full_name), doctor_treatments(treatments(slug, is_active))",
    )
    .eq("is_active", true)
    .order("slug")
    .returns<DirectDoctorProfileRow[]>();

  if (error) {
    if (isMissingSchemaObjectError(error)) {
      throw new Error(
        "Database Supabase belum dimigrasi (tabel/fungsi public.list_doctors belum tersedia). Jalankan supabase/migrations/0001–0005 dan seed.sql di Supabase.",
      );
    }
    throw new Error(error.message);
  }

  return (data ?? []).map((row) => {
    const profileObj = Array.isArray(row.profiles)
      ? row.profiles[0]
      : row.profiles;
    const fullName =
      profileObj?.full_name?.trim() || formatDoctorNameFromSlug(row.slug);
    const treatmentSlugs = (row.doctor_treatments ?? [])
      .map((dt) => dt.treatments)
      .filter((t): t is { slug: string; is_active?: boolean | null } =>
        Boolean(t?.slug && t.is_active !== false),
      )
      .map((t) => t.slug);

    return {
      slug: row.slug,
      full_name: fullName,
      specialty: row.specialty,
      bio: row.bio,
      avatar_path: row.avatar_path,
      treatment_slugs: treatmentSlugs,
    };
  });
}

/** Loads active doctors and treatments strictly from Supabase. */
export async function loadCatalog(): Promise<{
  doctors: Doctor[];
  treatments: Treatment[];
}> {
  const [doctorsRes, treatmentsRes] = await Promise.all([
    supabase.rpc("list_doctors"),
    supabase
      .from("treatments")
      .select("slug, name, description, duration_min, price_idr")
      .eq("is_active", true)
      .order("name")
      .returns<TreatmentCatalogRow[]>(),
  ]);

  let doctorRows: DoctorCatalogRow[];
  if (doctorsRes.error) {
    if (isMissingSchemaObjectError(doctorsRes.error)) {
      doctorRows = await loadDoctorsFromTablesFallback();
    } else {
      throw new Error(doctorsRes.error.message);
    }
  } else {
    doctorRows = (doctorsRes.data ?? []) as DoctorCatalogRow[];
  }

  if (treatmentsRes.error) {
    if (isMissingSchemaObjectError(treatmentsRes.error)) {
      throw new Error(
        "Tabel treatments belum tersedia di Supabase. Jalankan supabase/migrations/0001–0005 dan seed.sql di Supabase.",
      );
    }
    throw new Error(treatmentsRes.error.message);
  }

  const treatmentRows = treatmentsRes.data ?? [];

  return {
    doctors: doctorRows.map((row) => ({
      id: row.slug,
      name: row.full_name,
      specialty: row.specialty,
      treatmentIds: row.treatment_slugs ?? [],
      image: resolveDoctorImage(row.slug, row.avatar_path),
      about: row.bio ?? "",
    })),
    treatments: treatmentRows.map((row) => ({
      id: row.slug,
      name: row.name,
      icon: TREATMENT_ICONS[row.slug] ?? "spa",
      duration: `${row.duration_min} min`,
      price: formatIdr(row.price_idr),
      description: row.description ?? "",
    })),
  };
}

/** Loads published landing services and testimonials strictly from Supabase. */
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

  if (error) throw new Error(error.message);
  const rows = data ?? [];
  return {
    services: rows
      .filter((row) => row.kind === "service")
      .map((row) => row.payload as LandingService),
    testimonials: rows
      .filter((row) => row.kind === "testimonial")
      .map((row) => row.payload as LandingTestimonial),
  };
}

/** Loads published quotes strictly from Supabase site_content. */
export async function loadQuotes(): Promise<QuoteItem[]> {
  const { data, error } = await supabase
    .from("site_content")
    .select("payload")
    .eq("is_published", true)
    .eq("kind", "quote")
    .order("sort_order")
    .returns<{ payload: QuoteItem }[]>();

  if (error) throw new Error(error.message);
  return (data ?? []).map((row) => row.payload);
}

/** Loads the active primary clinic record from Supabase. */
export async function loadPrimaryClinic(): Promise<Clinic | null> {
  const { data, error } = await supabase
    .from("clinics")
    .select(
      "id, slug, name, address, city_label, phone, email, lat, lng, opening_hours",
    )
    .eq("is_active", true)
    .order("created_at")
    .limit(1)
    .returns<ClinicRow[]>();

  if (error) throw new Error(error.message);
  const row = data?.[0];
  return row ? mapClinicRow(row) : null;
}

/** Calls the Supabase nearest_clinics RPC with user GPS coordinates. */
export async function findNearestClinics(
  userLat: number,
  userLng: number,
): Promise<NearestClinic[]> {
  const { data, error } = await supabase.rpc("nearest_clinics", {
    user_lat: userLat,
    user_lng: userLng,
  });

  if (error) throw new Error(error.message);
  const rows = (data ?? []) as NearestClinicRow[];
  return rows.map((row) => ({
    ...mapClinicRow(row),
    distanceKm: row.distance_km,
  }));
}
