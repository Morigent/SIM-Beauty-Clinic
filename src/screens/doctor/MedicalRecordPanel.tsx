import type * as ImagePicker from "expo-image-picker";
import { useState } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { doctorStyles as s } from "../../theme/styles/routes/doctor.styles";
import { colors } from "../../theme/tokens";
import { uploadMedicalRecordPhoto } from "../../utils/api/doctorApi";
import type { MedicalRecordDetail } from "../../utils/api/types";
import { notify } from "../../utils/notify";
import { PhotoUploadSection } from "./PhotoUploadSection";
import { RevisionForm } from "./RevisionForm";
import { RevisionHistory } from "./RevisionHistory";

export function MedicalRecordPanel({
  patientName,
  patientId,
  treatmentName,
  recordId,
  detail,
  loading,
  reloading,
  onReload,
  onBack,
}: {
  patientName: string;
  patientId: string;
  treatmentName: string;
  recordId: string;
  detail: MedicalRecordDetail | null;
  loading: boolean;
  reloading: boolean;
  onReload: () => Promise<void>;
  onBack: () => void;
}) {
  const [uploadingKind, setUploadingKind] = useState<"before" | "after" | null>(
    null,
  );

  const consent = detail?.consents[0] ?? null;

  const uploadPhoto = async (
    kind: "before" | "after",
    asset: ImagePicker.ImagePickerAsset,
  ) => {
    if (!consent) throw new Error("Patient photo consent is required.");
    setUploadingKind(kind);
    try {
      await uploadMedicalRecordPhoto({
        recordId,
        patientId,
        kind,
        consentId: consent.id,
        asset,
      });
      notify(`${kind === "before" ? "Before" : "After"} photo uploaded.`);
      await onReload();
    } finally {
      setUploadingKind(null);
    }
  };

  return (
    <View style={s.panel}>
      <View style={s.panelHeader}>
        <View>
          <Text style={s.sectionTitle}>Medical record</Text>
          <Text style={s.sectionSubtitle}>
            {patientName} · {treatmentName}
          </Text>
        </View>
        <View style={s.actionsRow}>
          <Pressable style={s.backBtn} onPress={onBack}>
            <Text style={s.backBtnText}>Back to schedule</Text>
          </Pressable>
          <Pressable
            style={s.backBtn}
            disabled={reloading}
            onPress={() => void onReload()}
          >
            <Text style={s.backBtnText}>
              {reloading ? "Refreshing…" : "Refresh"}
            </Text>
          </Pressable>
        </View>
      </View>

      {consent ? (
        <View style={s.consentBox}>
          <Text style={s.consentTitle}>Photo consent on file</Text>
          <Text style={s.consentText}>
            Internal record consent signed{" "}
            {new Date(consent.signedAt).toLocaleDateString()}. Before/after
            photos can be uploaded for this patient.
          </Text>
        </View>
      ) : (
        <View style={s.warningBox}>
          <Text style={s.warningText}>
            No active internal-record photo consent for {patientName}. Photo
            upload is disabled (FR-DOK-05). Ask the patient to sign a consent,
            then refresh.
          </Text>
        </View>
      )}

      {loading ? (
        <View style={s.emptyBox}>
          <ActivityIndicator color={colors.tanDark} />
          <Text style={s.emptyText}>Loading medical record…</Text>
        </View>
      ) : detail ? (
        <>
          <View style={s.card}>
            <Text style={s.cardTitle}>Before / After Photos</Text>
            <PhotoUploadSection
              kind="before"
              attachments={detail.attachments.filter(
                (item) => item.kind === "before",
              )}
              consentId={consent?.id ?? null}
              uploading={uploadingKind === "before"}
              onUpload={(asset) => uploadPhoto("before", asset)}
            />
            <View style={s.divider} />
            <PhotoUploadSection
              kind="after"
              attachments={detail.attachments.filter(
                (item) => item.kind === "after",
              )}
              consentId={consent?.id ?? null}
              uploading={uploadingKind === "after"}
              onUpload={(asset) => uploadPhoto("after", asset)}
            />
          </View>

          <RevisionForm recordId={recordId} onSaved={onReload} />
          <RevisionHistory revisions={detail.revisions} />
        </>
      ) : (
        <View style={s.emptyBox}>
          <Text style={s.emptyText}>
            Could not load this medical record. Use Refresh to try again.
          </Text>
        </View>
      )}
    </View>
  );
}
