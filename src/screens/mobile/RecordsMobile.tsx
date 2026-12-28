import { router, useFocusEffect } from "expo-router";
import { useCallback, useRef, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { recordsStyles as s } from "../../theme/styles/mobile/records.styles";
import { colors, spacing } from "../../theme/tokens";
import { useAuthSession } from "../../utils/api/authApi";
import { loadPatientMedicalHistory } from "../../utils/api/patientApi";
import type { PatientMedicalRecordSummary } from "../../utils/api/types";
import { formatPrescriptionText } from "../../utils/prescription";

function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function RecordsMobile() {
  const insets = useSafeAreaInsets();
  const session = useAuthSession();
  const userId = session?.userId;

  const [records, setRecords] = useState<PatientMedicalRecordSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const loadTokenRef = useRef(0);

  const loadRecords = useCallback(async () => {
    if (!userId) return;
    const token = ++loadTokenRef.current;
    setLoading(true);
    setError(null);
    try {
      const items = await loadPatientMedicalHistory();
      if (loadTokenRef.current !== token) return;
      setRecords(items);
    } catch (err: unknown) {
      if (loadTokenRef.current !== token) return;
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load your medical records.",
      );
    } finally {
      if (loadTokenRef.current === token) setLoading(false);
    }
  }, [userId]);

  useFocusEffect(
    useCallback(() => {
      void loadRecords();
      return () => {
        loadTokenRef.current += 1;
      };
    }, [loadRecords]),
  );

  if (session === undefined) {
    return (
      <View style={s.loadingBox}>
        <ActivityIndicator color={colors.tanDark} />
      </View>
    );
  }

  if (!session) {
    return (
      <ScrollView
        style={s.screen}
        contentContainerStyle={[
          s.content,
          { paddingBottom: spacing.xxl + insets.bottom },
        ]}
      >
        <Text style={s.title}>Medical Records</Text>
        <Text style={s.subtitle}>
          Sign in to view your diagnoses, prescriptions, and doctor notes from
          every appointment.
        </Text>
        <Pressable
          style={({ pressed }) => [s.primaryBtn, pressed && s.primaryBtnPressed]}
          onPress={() => router.push("/sign-in")}
        >
          <Text style={s.primaryBtnText}>Sign In / Create Account</Text>
        </Pressable>
      </ScrollView>
    );
  }

  return (
    <ScrollView
      style={s.screen}
      contentContainerStyle={[
        s.content,
        { paddingBottom: spacing.xxl + insets.bottom },
      ]}
    >
      <Text style={s.title}>Medical Records</Text>
      <Text style={s.subtitle}>
        Your results, diagnoses, prescriptions, and notes — visible only to you
        and the doctor who treated you.
      </Text>

      {loading ? (
        <View style={s.stateCard}>
          <ActivityIndicator color={colors.tanDark} />
          <Text style={s.stateText}>Loading your records…</Text>
        </View>
      ) : error ? (
        <View style={s.stateCard}>
          <Text style={s.stateText}>{error}</Text>
          <Pressable style={s.retryBtn} onPress={() => void loadRecords()}>
            <Text style={s.retryBtnText}>Retry</Text>
          </Pressable>
        </View>
      ) : records.length === 0 ? (
        <View style={s.emptyBox}>
          <Text style={s.emptyText}>
            No medical records yet. Records appear here after a doctor writes
            your diagnosis and prescription.
          </Text>
        </View>
      ) : (
        records.map((record) => {
          const expanded = expandedId === record.appointmentId;
          const prescription = formatPrescriptionText(record.prescription);
          const hasDetails =
            record.hasRevision &&
            (record.diagnosis ||
              record.notes ||
              prescription ||
              record.followUpAt ||
              record.needsApproval);
          return (
            <View key={record.appointmentId} style={s.card}>
              <View style={s.cardTop}>
                <Text style={s.treatmentName}>{record.treatmentName}</Text>
                <View style={s.statusPill}>
                  <Text style={s.statusText}>
                    {record.status.replace("_", " ")}
                  </Text>
                </View>
              </View>
              <Text style={s.meta}>{record.doctorName}</Text>
              <Text style={s.time}>{formatDateTime(record.startsAt)}</Text>

              {hasDetails ? (
                <Pressable
                  style={s.toggleBtn}
                  onPress={() =>
                    setExpandedId(expanded ? null : record.appointmentId)
                  }
                >
                  <Text style={s.toggleText}>
                    {expanded ? "Hide results" : "View results"}
                  </Text>
                </Pressable>
              ) : (
                <Text style={s.time}>
                  {record.hasRevision
                    ? "No details recorded yet."
                    : "No results yet — your doctor hasn't added them."}
                </Text>
              )}

              {expanded && hasDetails ? (
                <View style={s.detailBox}>
                  {record.diagnosis ? (
                    <>
                      <Text style={s.detailLabel}>Diagnosis</Text>
                      <Text style={s.detailValue}>{record.diagnosis}</Text>
                    </>
                  ) : null}
                  {record.notes ? (
                    <>
                      <Text style={s.detailLabel}>Notes</Text>
                      <Text style={s.detailValue}>{record.notes}</Text>
                    </>
                  ) : null}
                  {prescription ? (
                    <>
                      <Text style={s.detailLabel}>Prescription</Text>
                      <Text style={s.detailValue}>{prescription}</Text>
                    </>
                  ) : null}
                  {record.followUpAt ? (
                    <>
                      <Text style={s.detailLabel}>Follow-up</Text>
                      <Text style={s.detailValue}>
                        {formatDateTime(record.followUpAt)}
                      </Text>
                    </>
                  ) : null}
                  {record.needsApproval ? (
                    <>
                      <Text style={s.detailLabel}>Status</Text>
                      <Text style={s.detailValue}>Needs approval</Text>
                    </>
                  ) : null}
                </View>
              ) : null}
            </View>
          );
        })
      )}
    </ScrollView>
  );
}
