import { useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { colors } from "../../theme/tokens";
import { doctorStyles as s } from "../../theme/styles/routes/doctor.styles";
import { addMedicalRecordRevision } from "../../utils/api/doctorApi";
import type { PrescriptionItem } from "../../utils/api/types";
import { notify } from "../../utils/notify";

function parsePrescription(input: string): PrescriptionItem[] {
  return input
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((name) => ({ name }));
}

/** FR-DOK-08: saving always appends a new immutable revision. */
export function RevisionForm({
  recordId,
  onSaved,
}: {
  recordId: string;
  onSaved: () => Promise<void>;
}) {
  const [diagnosis, setDiagnosis] = useState("");
  const [notes, setNotes] = useState("");
  const [prescriptionText, setPrescriptionText] = useState("");
  const [followUpText, setFollowUpText] = useState("");
  const [needsApproval, setNeedsApproval] = useState(false);
  const [saving, setSaving] = useState(false);

  const save = async () => {
    if (saving) return;
    if (!diagnosis.trim() && !notes.trim() && !prescriptionText.trim()) {
      notify("Add a diagnosis, notes, or prescription before saving.");
      return;
    }

    let followUpAt: string | null = null;
    if (followUpText.trim()) {
      const parsed = new Date(followUpText.trim());
      if (Number.isNaN(parsed.getTime())) {
        notify("Enter the follow-up date/time like 2026-01-05 10:00.");
        return;
      }
      followUpAt = parsed.toISOString();
    }

    setSaving(true);
    try {
      await addMedicalRecordRevision({
        recordId,
        diagnosis,
        notes,
        prescription: parsePrescription(prescriptionText),
        followUpAt,
        needsApproval,
      });
      setDiagnosis("");
      setNotes("");
      setPrescriptionText("");
      setFollowUpText("");
      setNeedsApproval(false);
      notify("New revision saved.");
      await onSaved();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to save revision.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={s.card}>
      <Text style={s.cardTitle}>New Revision</Text>
      <Text style={s.label}>Diagnosis</Text>
      <TextInput
        style={s.input}
        value={diagnosis}
        onChangeText={setDiagnosis}
        placeholder="Diagnosis"
        placeholderTextColor={colors.muted}
      />
      <Text style={s.label}>Notes</Text>
      <TextInput
        style={[s.input, s.inputMultiline]}
        value={notes}
        onChangeText={setNotes}
        placeholder="Clinical notes"
        placeholderTextColor={colors.muted}
        multiline
      />
      <Text style={s.label}>Prescription (one item per line)</Text>
      <TextInput
        style={[s.input, s.inputMultiline]}
        value={prescriptionText}
        onChangeText={setPrescriptionText}
        placeholder="Hydrating serum — twice daily · 14 days"
        placeholderTextColor={colors.muted}
        multiline
      />
      <Text style={s.label}>Follow-up (optional)</Text>
      <TextInput
        style={s.input}
        value={followUpText}
        onChangeText={setFollowUpText}
        placeholder="2026-01-05 10:00"
        placeholderTextColor={colors.muted}
      />
      <Pressable
        style={s.photoRow}
        onPress={() => setNeedsApproval((prev) => !prev)}
      >
        <Text style={s.revisionText}>
          {needsApproval ? "☑" : "☐"} Needs doctor/admin approval
        </Text>
      </Pressable>
      <Pressable
        style={[s.button, saving && s.buttonDisabled]}
        disabled={saving}
        onPress={() => void save()}
      >
        <Text style={s.buttonText}>
          {saving ? "Saving revision..." : "Save revision"}
        </Text>
      </Pressable>
    </View>
  );
}
