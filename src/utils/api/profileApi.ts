import { supabase } from "../supabase";
import type { Profile, ProfileDraft } from "./types";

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
