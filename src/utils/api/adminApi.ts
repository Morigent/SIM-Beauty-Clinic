import { supabase } from "../supabase";
import type { AdminDashboardData, AppointmentStatus } from "./types";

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
    supabase.rpc("admin_list_appointments", { p_limit: 15 }),
  ]);

  const err =
    bookingsRes.error ?? clientsRes.error ?? servicesRes.error ?? recentRes.error;
  if (err) throw new Error(err.message);

  const recentRows = (recentRes.data ?? []) as AdminAppointmentRow[];

  return {
    bookingsCount: bookingsRes.count ?? 0,
    clientsCount: clientsRes.count ?? 0,
    servicesCount: servicesRes.count ?? 0,
    recentAppointments: recentRows.map((row) => ({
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
