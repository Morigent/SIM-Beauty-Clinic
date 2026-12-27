import { File as ExpoFile } from "expo-file-system";
import type * as ImagePicker from "expo-image-picker";
import { Platform } from "react-native";
import { supabase } from "../supabase";
import type {
  AppointmentStatus,
  AttachmentKind,
  DoctorAppointment,
  MedicalRecordAttachment,
  MedicalRecordDetail,
  MedicalRecordRevision,
  PhotoConsent,
  PrescriptionItem,
} from "./types";

const MEDICAL_RECORDS_BUCKET = "medical-records";
/** prd.md §5.10: medical photos are only served via short-lived signed URLs. */
const SIGNED_URL_TTL_SECONDS = 60;

type DoctorAppointmentRow = {
  id: string;
  starts_at: string;
  ends_at: string;
  status: AppointmentStatus;
  patient_id: string;
  patient_name: string;
  treatment_name: string;
  record_id: string | null;
};

type RevisionRow = {
  id: string;
  version: number;
  diagnosis: string | null;
  notes: string | null;
  prescription: PrescriptionItem[] | null;
  follow_up_at: string | null;
  needs_approval: boolean;
  created_by: string;
  created_at: string;
};

type AttachmentRow = {
  id: string;
  storage_path: string;
  kind: AttachmentKind;
  consent_id: string | null;
  captured_at: string;
  created_by: string;
};

type ConsentRow = {
  id: string;
  patient_id: string;
  scope: "internal_record" | "public_gallery";
  signed_at: string;
  revoked_at: string | null;
};

function throwOnError(error: { message: string } | null): void {
  if (error) throw new Error(error.message);
}

/** FR-DOK-01: appointments assigned to the signed-in doctor. */
export async function loadDoctorAppointments(): Promise<DoctorAppointment[]> {
  const { data, error } = await supabase.rpc("doctor_list_appointments", {
    p_limit: 100,
  });
  throwOnError(error);

  return ((data ?? []) as DoctorAppointmentRow[]).map((row) => ({
    id: row.id,
    startsAt: row.starts_at,
    endsAt: row.ends_at,
    status: row.status,
    patientId: row.patient_id,
    patientName: row.patient_name,
    treatmentName: row.treatment_name,
    recordId: row.record_id,
  }));
}

/** Creates the single medical record for an assigned appointment (idempotent). */
export async function ensureMedicalRecord(appointmentId: string): Promise<string> {
  const { data, error } = await supabase.rpc("doctor_ensure_medical_record", {
    p_appointment_id: appointmentId,
  });
  throwOnError(error);
  if (typeof data !== "string" || !data) {
    throw new Error("Failed to open the medical record.");
  }
  return data;
}

async function signAttachmentPaths(
  paths: string[],
): Promise<Record<string, string>> {
  const urls: Record<string, string> = {};
  if (paths.length === 0) return urls;

  const { data, error } = await supabase.storage
    .from(MEDICAL_RECORDS_BUCKET)
    .createSignedUrls(paths, SIGNED_URL_TTL_SECONDS);
  throwOnError(error);

  for (const entry of data ?? []) {
    if (entry.path && entry.signedUrl) urls[entry.path] = entry.signedUrl;
  }
  return urls;
}

/** Loads immutable revisions, attachment previews (signed), and active consents. */
export async function loadMedicalRecord(
  recordId: string,
  patientId: string,
): Promise<MedicalRecordDetail> {
  const [revisionsRes, attachmentsRes, consentsRes] = await Promise.all([
    supabase
      .from("medical_record_revisions")
      .select(
        "id, version, diagnosis, notes, prescription, follow_up_at, needs_approval, created_by, created_at",
      )
      .eq("record_id", recordId)
      .order("version", { ascending: false })
      .returns<RevisionRow[]>(),
    supabase
      .from("medical_record_attachments")
      .select("id, storage_path, kind, consent_id, captured_at, created_by")
      .eq("record_id", recordId)
      .order("captured_at", { ascending: false })
      .returns<AttachmentRow[]>(),
    supabase
      .from("photo_consents")
      .select("id, patient_id, scope, signed_at, revoked_at")
      .eq("patient_id", patientId)
      .eq("scope", "internal_record")
      .is("revoked_at", null)
      .order("signed_at", { ascending: false })
      .returns<ConsentRow[]>(),
  ]);

  throwOnError(revisionsRes.error ?? attachmentsRes.error ?? consentsRes.error);

  const attachmentRows = attachmentsRes.data ?? [];
  const signedUrls = await signAttachmentPaths(
    attachmentRows.map((row) => row.storage_path),
  );

  const revisions: MedicalRecordRevision[] = (revisionsRes.data ?? []).map(
    (row) => ({
      id: row.id,
      version: row.version,
      diagnosis: row.diagnosis,
      notes: row.notes,
      prescription: row.prescription,
      followUpAt: row.follow_up_at,
      needsApproval: row.needs_approval,
      createdBy: row.created_by,
      createdAt: row.created_at,
    }),
  );

  const attachments: MedicalRecordAttachment[] = attachmentRows.map((row) => ({
    id: row.id,
    storagePath: row.storage_path,
    kind: row.kind,
    consentId: row.consent_id,
    capturedAt: row.captured_at,
    createdBy: row.created_by,
    signedUrl: signedUrls[row.storage_path] ?? null,
  }));

  const consents: PhotoConsent[] = (consentsRes.data ?? []).map((row) => ({
    id: row.id,
    patientId: row.patient_id,
    scope: row.scope,
    signedAt: row.signed_at,
    revokedAt: row.revoked_at,
  }));

  return { revisions, attachments, consents };
}

/** FR-DOK-08: edit = a new immutable revision, never an overwrite. */
export async function addMedicalRecordRevision(input: {
  recordId: string;
  diagnosis: string;
  notes: string;
  prescription: PrescriptionItem[];
  followUpAt: string | null;
  needsApproval: boolean;
}): Promise<string> {
  const { data, error } = await supabase.rpc(
    "doctor_add_medical_record_revision",
    {
      p_record_id: input.recordId,
      p_diagnosis: input.diagnosis.trim() || null,
      p_notes: input.notes.trim() || null,
      p_prescription: input.prescription,
      p_follow_up_at: input.followUpAt,
      p_needs_approval: input.needsApproval,
    },
  );
  throwOnError(error);
  if (typeof data !== "string" || !data) {
    throw new Error("Failed to save the revision.");
  }
  return data;
}

function extensionForMime(mimeType: string | undefined): string {
  if (mimeType === "image/png") return "png";
  if (mimeType === "image/webp") return "webp";
  return "jpg";
}

function createFileId(): string {
  const random = Math.random().toString(36).slice(2, 10);
  return `${Date.now().toString(36)}-${random}`;
}

/**
 * Reads picked/captured image bytes as an ArrayBuffer.
 * Native uses the SDK 58 File class (expo-file-system); web uses the browser File.
 * Static import: expo-file-system ships a web shim, but only native reads execute
 * on native paths here, so web never constructs the native File class.
 */
async function readAssetBytes(
  asset: ImagePicker.ImagePickerAsset,
): Promise<ArrayBuffer> {
  if (Platform.OS === "web") {
    if (!asset.file) throw new Error("Selected image data is unavailable.");
    return asset.file.arrayBuffer();
  }

  const file = new ExpoFile(asset.uri);
  return file.arrayBuffer();
}

/**
 * FR-DOK-05 / prd.md §6.2: uploads a before/after photo to the private
 * `medical-records` bucket and registers the attachment row.
 * Caller must supply an active internal_record consent.
 */
export async function uploadMedicalRecordPhoto(input: {
  recordId: string;
  patientId: string;
  kind: Extract<AttachmentKind, "before" | "after">;
  consentId: string;
  asset: ImagePicker.ImagePickerAsset;
}): Promise<void> {
  if (!input.consentId) {
    throw new Error("Patient photo consent is required before uploading.");
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Log in as the assigned doctor to upload photos.");

  const bytes = await readAssetBytes(input.asset);
  if (bytes.byteLength === 0) {
    throw new Error("Selected image is empty.");
  }

  const extension = extensionForMime(input.asset.mimeType);
  const storagePath = `${input.patientId}/${input.recordId}/${createFileId()}.${extension}`;
  const contentType = input.asset.mimeType ?? "image/jpeg";

  const uploadRes = await supabase.storage
    .from(MEDICAL_RECORDS_BUCKET)
    .upload(storagePath, bytes, { contentType, upsert: false });
  throwOnError(uploadRes.error);

  const insertRes = await supabase
    .from("medical_record_attachments")
    .insert({
      record_id: input.recordId,
      storage_path: storagePath,
      kind: input.kind,
      consent_id: input.consentId,
      created_by: user.id,
    })
    .select("id")
    .single();

  if (insertRes.error) {
    // Best-effort cleanup so a failed DB insert does not leave an orphan file.
    await supabase.storage
      .from(MEDICAL_RECORDS_BUCKET)
      .remove([storagePath])
      .catch(() => undefined);
    throw new Error(insertRes.error.message);
  }
}
