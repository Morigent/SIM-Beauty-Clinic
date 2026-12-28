import { Text, View } from "react-native";
import { doctorStyles as s } from "../../theme/styles/routes/doctor.styles";
import { formatPrescriptionText } from "../../utils/prescription";
import type { MedicalRecordRevision } from "../../utils/api/types";

/** FR-DOK-08: revision history is strictly read-only; edits create new revisions. */
export function RevisionHistory({
  revisions,
}: {
  revisions: MedicalRecordRevision[];
}) {
  return (
    <View style={s.card}>
      <Text style={s.cardTitle}>Revision History (append-only)</Text>
      {revisions.length === 0 ? (
        <Text style={s.historyEmpty}>
          No revisions yet. Save the first one above.
        </Text>
      ) : (
        revisions.map((revision) => {
          const prescription = formatPrescriptionText(revision.prescription);
          return (
            <View key={revision.id} style={s.revisionCard}>
              <View style={s.revisionMeta}>
                <Text style={s.revisionVersion}>v{revision.version}</Text>
                <Text style={s.revisionDate}>
                  {new Date(revision.createdAt).toLocaleString()}
                </Text>
              </View>
              {revision.diagnosis ? (
                <Text style={s.revisionText}>
                  Diagnosis: {revision.diagnosis}
                </Text>
              ) : null}
              {revision.notes ? (
                <Text style={s.revisionText}>Notes: {revision.notes}</Text>
              ) : null}
              {prescription ? (
                <Text style={s.revisionText}>
                  Prescription: {prescription}
                </Text>
              ) : null}
              {revision.followUpAt ? (
                <Text style={s.revisionText}>
                  Follow-up: {new Date(revision.followUpAt).toLocaleString()}
                </Text>
              ) : null}
              {revision.needsApproval ? (
                <Text style={s.revisionText}>Needs approval</Text>
              ) : null}
            </View>
          );
        })
      )}
    </View>
  );
}
