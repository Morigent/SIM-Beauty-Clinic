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

  if (doctorsRes.error) throw new Error(doctorsRes.error.message);
  if (treatmentsRes.error) throw new Error(treatmentsRes.error.message);

  const doctorRows = (doctorsRes.data ?? []) as DoctorCatalogRow[];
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
