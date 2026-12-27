import { Stack } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { doctorStyles as s } from "../../theme/styles/routes/doctor.styles";
import { colors, spacing } from "../../theme/tokens";
import {
  ensureMedicalRecord,
  loadDoctorAppointments,
  loadMedicalRecord,
} from "../../utils/api/doctorApi";
import type {
  DoctorAppointment,
  MedicalRecordDetail,
} from "../../utils/api/types";
import { notify } from "../../utils/notify";
import { MedicalRecordPanel } from "./MedicalRecordPanel";

function isSameDay(date: string, reference: Date): boolean {
  const d = new Date(date);
  return (
    d.getFullYear() === reference.getFullYear() &&
    d.getMonth() === reference.getMonth() &&
    d.getDate() === reference.getDate()
  );
}

export function DoctorPortal({
  email,
  onSignOut,
}: {
  email: string | null;
  onSignOut: () => Promise<void>;
}) {
  const insets = useSafeAreaInsets();
  const [appointments, setAppointments] = useState<DoctorAppointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [recordId, setRecordId] = useState<string | null>(null);
  const [detail, setDetail] = useState<MedicalRecordDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailReloading, setDetailReloading] = useState(false);
  const loadTokenRef = useRef(0);

  const selected = appointments.find((item) => item.id === selectedId) ?? null;

  // Initial load effect: setState only happens in async callbacks.
  useEffect(() => {
    let cancelled = false;
    loadDoctorAppointments()
      .then((items) => {
        if (!cancelled) setAppointments(items);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          notify(
            err instanceof Error ? err.message : "Failed to load schedule.",
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const refreshAppointments = useCallback(async () => {
    setRefreshing(true);
    try {
      setAppointments(await loadDoctorAppointments());
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to load schedule.");
    } finally {
      setRefreshing(false);
    }
  }, []);

  const loadRecord = useCallback(async (appointment: DoctorAppointment) => {
    const token = ++loadTokenRef.current;
    setDetailLoading(true);
    setDetail(null);
    try {
      const id = await ensureMedicalRecord(appointment.id);
      if (loadTokenRef.current !== token) return;
      setRecordId(id);
      setAppointments((prev) =>
        prev.map((item) =>
          item.id === appointment.id ? { ...item, recordId: id } : item,
        ),
      );
      const nextDetail = await loadMedicalRecord(id, appointment.patientId);
      if (loadTokenRef.current !== token) return;
      setDetail(nextDetail);
    } catch (err) {
      if (loadTokenRef.current !== token) return;
      setDetail(null);
      notify(err instanceof Error ? err.message : "Failed to open record.");
    } finally {
      if (loadTokenRef.current === token) setDetailLoading(false);
    }
  }, []);

  const reloadRecord = useCallback(async () => {
    if (!selected) return;
    const token = ++loadTokenRef.current;
    setDetailReloading(true);
    try {
      const id = recordId ?? (await ensureMedicalRecord(selected.id));
      if (loadTokenRef.current !== token) return;
      setRecordId(id);
      const nextDetail = await loadMedicalRecord(id, selected.patientId);
      if (loadTokenRef.current !== token) return;
      setDetail(nextDetail);
    } catch (err) {
      if (loadTokenRef.current !== token) return;
      notify(err instanceof Error ? err.message : "Failed to refresh record.");
    } finally {
      if (loadTokenRef.current === token) setDetailReloading(false);
    }
  }, [selected, recordId]);

  const openAppointment = (appointment: DoctorAppointment) => {
    setSelectedId(appointment.id);
    setRecordId(appointment.recordId);
    void loadRecord(appointment);
  };

  const closeRecord = () => {
    loadTokenRef.current += 1;
    setSelectedId(null);
    setRecordId(null);
    setDetail(null);
    setDetailLoading(false);
    setDetailReloading(false);
  };

  return (
    <ScrollView
      style={s.screen}
      contentContainerStyle={[
        s.content,
        { paddingBottom: spacing.section + insets.bottom },
      ]}
    >
      <Stack.Screen options={{ title: "Doctor", headerShown: false }} />

      <View style={s.headerRow}>
        <View>
          <Text style={s.title}>Doctor Portal</Text>
          <Text style={s.subtitle}>
            Schedule and medical records ({email ?? "doctor"})
          </Text>
        </View>
        <View style={s.actionsRow}>
          <Pressable
            style={s.outline}
            disabled={refreshing}
            onPress={() => void refreshAppointments()}
          >
            <Text style={s.outlineText}>
              {refreshing ? "Refreshing..." : "Refresh"}
            </Text>
          </Pressable>
          <Pressable style={s.signOut} onPress={() => void onSignOut()}>
            <Text style={s.signOutText}>Sign out</Text>
          </Pressable>
        </View>
      </View>

      {loading ? (
        <View style={s.emptyBox}>
          <ActivityIndicator color={colors.tanDark} />
          <Text style={s.emptyText}>Loading schedule…</Text>
        </View>
      ) : selected ? (
        <MedicalRecordPanel
          patientName={selected.patientName}
          patientId={selected.patientId}
          treatmentName={selected.treatmentName}
          recordId={recordId ?? ""}
          detail={detail}
          loading={detailLoading}
          reloading={detailReloading}
          onReload={reloadRecord}
          onBack={closeRecord}
        />
      ) : appointments.length === 0 ? (
        <View style={s.emptyBox}>
          <Text style={s.emptyText}>
            No appointments assigned to you yet. Bookings appear here once a
            patient schedules a treatment with you.
          </Text>
        </View>
      ) : (
        <View style={s.panel}>
          <View>
            <Text style={s.sectionTitle}>My schedule</Text>
            <Text style={s.sectionSubtitle}>
              Open an appointment to write its medical record and upload
              before/after photos.
            </Text>
          </View>
          <View style={s.list}>
            {appointments.map((appointment) => {
              const today = isSameDay(appointment.startsAt, new Date());
              return (
                <View key={appointment.id} style={s.appointmentCard}>
                  <View style={s.appointmentTop}>
                    <Text style={s.appointmentPatient}>
                      {appointment.patientName}
                    </Text>
                    <Text style={s.statusBadge}>{appointment.status}</Text>
                  </View>
                  <Text style={s.appointmentMeta}>
                    {appointment.treatmentName}
                  </Text>
                  <Text style={s.appointmentTime}>
                    {today ? "Today · " : ""}
                    {new Date(appointment.startsAt).toLocaleString()}
                  </Text>
                  <Pressable
                    style={s.openRecordBtn}
                    onPress={() => openAppointment(appointment)}
                  >
                    <Text style={s.openRecordBtnText}>
                      {appointment.recordId
                        ? "Open medical record"
                        : "Start medical record"}
                    </Text>
                  </Pressable>
                </View>
              );
            })}
          </View>
        </View>
      )}
    </ScrollView>
  );
}
