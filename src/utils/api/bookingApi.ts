import { supabase } from "../supabase";
import { formatLocalDateOnly } from "./formatters";
import type { Appointment, AppointmentStatus } from "./types";

type UpcomingRow = {
  id: string;
  starts_at: string;
  status: AppointmentStatus;
  doctor: { slug: string };
  treatment: { slug: string };
};

/** Loads scheduled "HH:mm" slots for a doctor on a given date from Supabase. */
export async function loadDoctorScheduleSlots(
  doctorSlug: string,
  date: Date,
): Promise<string[]> {
  const { data, error } = await supabase.rpc("list_doctor_schedule_slots", {
    p_doctor_slug: doctorSlug,
    p_date: formatLocalDateOnly(date),
  });

  if (error) throw new Error(error.message);
  const rows = (data ?? []) as { slot_time: string }[];
  return rows.map((row) => row.slot_time);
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

  const { data, error } = await supabase.rpc("list_booked_slots", {
    p_doctor_slug: doctorSlug,
    p_range_start: rangeStart.toISOString(),
    p_range_end: rangeEnd.toISOString(),
  });

  if (error) throw new Error(error.message);
  const rows = (data ?? []) as { starts_at: string }[];

  return rows.map((row) => {
    const d = new Date(row.starts_at);
    return `${String(d.getHours()).padStart(2, "0")}:${String(
      d.getMinutes(),
    ).padStart(2, "0")}`;
  });
}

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
