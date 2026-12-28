import { supabase } from "../supabase";
import type {
  AppointmentStatus,
  PatientMedicalRecordSummary,
  PrescriptionItem,
} from "./types";

type PatientHistoryRow = {
  appointment_id: string;
  record_id: string | null;
  starts_at: string;
  status: AppointmentStatus;
  treatment_name: string;
  doctor_name: string;
  diagnosis: string | null;
  notes: string | null;
  prescription: PrescriptionItem[] | null;
  follow_up_at: string | null;
  needs_approval: boolean;
  has_revision: boolean;
  revision_created_at: string | null;
};

/** Own appointments + latest record revision; ownership is enforced in RPC + 0006 RLS. */
export async function loadPatientMedicalHistory(): Promise<
  PatientMedicalRecordSummary[]
> {
  const { data, error } = await supabase.rpc("patient_medical_history", {
    p_limit: 100,
  });
  if (error) throw new Error(error.message);

  return ((data ?? []) as PatientHistoryRow[]).map((row) => ({
    recordId: row.record_id,
    appointmentId: row.appointment_id,
    startsAt: row.starts_at,
    status: row.status,
    treatmentName: row.treatment_name,
    doctorName: row.doctor_name,
    diagnosis: row.diagnosis,
    notes: row.notes,
    prescription: row.prescription,
    followUpAt: row.follow_up_at,
    needsApproval: row.needs_approval,
    hasRevision: row.has_revision,
    revisionCreatedAt: row.revision_created_at,
  }));
}
