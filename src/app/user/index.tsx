import MaterialDesignIcons from "@react-native-vector-icons/material-design-icons";
import { Stack, router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  type ScrollViewInstance,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, spacing, styles } from "../../theme/style";
import {
  DOCTORS,
  TIME_SLOTS,
  TREATMENTS,
  cancelAppointment,
  createAppointment,
  loadBookedSlots,
  loadCatalog,
  loadUpcomingAppointment,
  useAuthSession,
  type Appointment,
  type Doctor,
  type Treatment,
} from "../../utils/data";
import { notify } from "../../utils/notify";

type Mode = "doctor" | "treatment";

function formatStartsAt(iso: string): string {
  const start = new Date(iso);
  const date = start.toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
  const time = `${String(start.getHours()).padStart(2, "0")}:${String(
    start.getMinutes(),
  ).padStart(2, "0")}`;
  return `${date} at ${time}`;
}

function nextWeekDays(): { day: string; date: number; month: string }[] {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return {
      day: d.toLocaleDateString(undefined, { weekday: "short" }),
      date: d.getDate(),
      month: d.toLocaleDateString(undefined, { month: "short" }),
    };
  });
}

export default function User() {
  const insets = useSafeAreaInsets();
  const [mode, setMode] = useState<Mode>("doctor");
  const [doctors, setDoctors] = useState<Doctor[]>(DOCTORS);
  const [treatments, setTreatments] = useState<Treatment[]>(TREATMENTS);
  const [doctorId, setDoctorId] = useState(DOCTORS[0].id);
  const [treatmentId, setTreatmentId] = useState(TREATMENTS[0].id);
  const [dayIndex, setDayIndex] = useState(0);
  const [slot, setSlot] = useState<string | null>(null);
  const [bookedSlots, setBookedSlots] = useState<string[]>([]);
  const [slotRefresh, setSlotRefresh] = useState(0);
  const [nowMs, setNowMs] = useState(() => Date.now());
  // Tagged with the session that loaded it, so signing out drops the card
  // without a synchronous setState inside the effect.
  const [loaded, setLoaded] = useState<{
    userId: string;
    appointment: Appointment | null;
  } | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [warning, setWarning] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [scheduleY, setScheduleY] = useState(0);
  const session = useAuthSession();

  const scrollRef = useRef<ScrollViewInstance>(null);

  const userId = session?.userId;

  useEffect(() => {
    let cancelled = false;
    loadCatalog().then((catalog) => {
      if (cancelled) return;
      setDoctors(catalog.doctors);
      setTreatments(catalog.treatments);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    loadUpcomingAppointment()
      .then((next) => {
        if (!cancelled) setLoaded({ userId, appointment: next });
      })
      .catch((error: Error) => notify(error.message));
    return () => {
      cancelled = true;
    };
  }, [userId]);

  const doctor = doctors.find((d) => d.id === doctorId) ?? doctors[0];
  const treatment =
    treatments.find((t) => t.id === treatmentId) ?? treatments[0];

  useEffect(() => {
    let cancelled = false;
    const targetDate = new Date();
    targetDate.setDate(targetDate.getDate() + dayIndex);
    loadBookedSlots(doctor.id, targetDate).then((taken) => {
      if (cancelled) return;
      setBookedSlots(taken);
      setNowMs(Date.now());
      setSlot((current) =>
        current && taken.includes(current) ? null : current,
      );
    });
    return () => {
      cancelled = true;
    };
  }, [doctor.id, dayIndex, slotRefresh]);

  const loadedAppointment = loaded?.userId === userId ? loaded : null;
  const appointment = loadedAppointment?.appointment ?? null;

  const days = nextWeekDays();

  // Keep the pair consistent when a doctor offers at least one treatment.
  const pickDoctor = (id: string) => {
    const next = doctors.find((d) => d.id === id);
    if (!next) return;
    setDoctorId(next.id);
    if (
      next.treatmentIds.length > 0 &&
      !next.treatmentIds.includes(treatment.id)
    ) {
      setTreatmentId(next.treatmentIds[0]);
    }
    setSlot(null);
  };

  const pickTreatment = (id: string) => {
    setTreatmentId(id);
    if (
      !doctors.some((d) => d.id === doctor.id && d.treatmentIds.includes(id))
    ) {
      const match = doctors.find((d) => d.treatmentIds.includes(id));
      if (match) setDoctorId(match.id);
    }
    setSlot(null);
  };

  const doctorTreatments = treatments.filter((t) =>
    doctor.treatmentIds.includes(t.id),
  );
  const capableDoctors = doctors.filter((d) =>
    d.treatmentIds.includes(treatment.id),
  );
  const canBookSelected = doctorTreatments.some((t) => t.id === treatment.id);

  const selectedDay = days[dayIndex];

  const appointmentDoctor = appointment
    ? doctors.find((d) => d.id === appointment.doctorId)
    : null;
  const appointmentTreatment = appointment
    ? treatments.find((t) => t.id === appointment.treatmentId)
    : null;

  const isSlotPast = (time: string): boolean => {
    if (dayIndex !== 0) return false;
    const [hours, minutes] = time.split(":").map(Number);
    const candidate = new Date(nowMs);
    candidate.setHours(hours, minutes, 0, 0);
    return candidate.getTime() <= nowMs;
  };

  const acceptBooking = async () => {
    if (!slot || submitting || session === undefined || !canBookSelected) {
      return;
    }
    if (!session) {
      setConfirmOpen(false);
      router.push("/sign-in");
      return;
    }

    const startsAt = new Date();
    startsAt.setDate(startsAt.getDate() + dayIndex);
    const [hours, minutes] = slot.split(":").map(Number);
    startsAt.setHours(hours, minutes, 0, 0);

    if (startsAt.getTime() <= Date.now()) {
      setConfirmOpen(false);
      setSlot(null);
      setNowMs(Date.now());
      setWarning("This time slot has already passed. Pick another slot.");
      return;
    }

    setSubmitting(true);
    const error = await createAppointment(doctor.id, treatment.id, startsAt);
    setSubmitting(false);
    setConfirmOpen(false);
    setSlotRefresh((n) => n + 1);
    if (error) {
      setWarning(error);
      scrollRef.current?.scrollTo({
        y: Math.max(scheduleY - 24, 0),
        animated: true,
      });
      return;
    }

    const next = await loadUpcomingAppointment().catch((e: Error) => {
      notify(e.message);
      return null;
    });
    setLoaded({ userId: session.userId, appointment: next });
    setSlot(null);
    setWarning(null);
  };

  // Missing input is not a dead end: point the user at the section that needs it.
  const requestSchedule = () => {
    if (!canBookSelected) {
      setWarning("Select a doctor who offers at least one treatment.");
      return;
    }
    if (!slot) {
      setWarning("Select a time slot to continue.");
      scrollRef.current?.scrollTo({
        y: Math.max(scheduleY - 24, 0),
        animated: true,
      });
      return;
    }
    setConfirmOpen(true);
  };

  return (
    <>
      <Stack.Screen
        options={{
          title: "LuxeDerm",
          headerStyle: { backgroundColor: colors.cream },
          headerShadowVisible: false,
          headerTintColor: colors.inkSoft,
          headerRight: () => (
            <Pressable
              onPress={() => {
                if (session === null) {
                  router.push("/sign-in");
                } else {
                  router.push("/profile");
                }
              }}
              accessibilityLabel="Profile"
              style={styles.bookingHeaderButton}
            >
              <MaterialDesignIcons
                name="account-circle-outline"
                size={26}
                color={colors.inkSoft}
              />
            </Pressable>
          ),
        }}
      />

      <ScrollView
        ref={scrollRef}
        style={styles.bookingScreen}
        contentContainerStyle={[
          styles.bookingContent,
          { paddingBottom: spacing.xxl + insets.bottom },
        ]}
      >
        {appointment && appointmentDoctor && appointmentTreatment ? (
          <View style={styles.bookingConfirmed}>
            <Text style={styles.bookingConfirmedTitle}>Your appointment</Text>
            <Text style={styles.bookingConfirmedBody}>
              {appointmentDoctor.name} — {appointmentTreatment.name}
            </Text>
            <Text style={styles.bookingConfirmedMeta}>
              {formatStartsAt(appointment.startsAt)}
            </Text>
            <View style={styles.bookingStatusPill}>
              <Text style={styles.bookingStatusText}>
                {appointment.status.replace("_", " ")}
              </Text>
            </View>
            <View style={styles.bookingModalActions}>
              <Pressable
                style={styles.bookingModalCancel}
                onPress={async () => {
                  if (!userId) return;
                  const error = await cancelAppointment(appointment.id);
                  if (error) {
                    notify(error);
                    return;
                  }
                  setLoaded({ userId, appointment: null });
                  setSlotRefresh((n) => n + 1);
                }}
              >
                <Text style={styles.bookingModalCancelText}>
                  Cancel appointment
                </Text>
              </Pressable>
            </View>
          </View>
        ) : null}

        <View style={styles.bookingHeader}>
          <Text style={styles.bookingTitle}>Book a treatment</Text>
          <Text style={styles.bookingSubtitle}>
            {canBookSelected
              ? `${treatment.name} with ${doctor.name} · ${treatment.duration} · ${treatment.price}`
              : `${doctor.name} currently has no treatments assigned`}
          </Text>
        </View>

        <View style={styles.bookingTabs}>
          {(["doctor", "treatment"] as Mode[]).map((m) => {
            const active = m === mode;
            return (
              <Pressable
                key={m}
                style={[styles.bookingTab, active && styles.bookingTabActive]}
                onPress={() => setMode(m)}
              >
                <Text
                  style={[
                    styles.bookingTabText,
                    active && styles.bookingTabTextActive,
                  ]}
                >
                  {m === "doctor" ? "By doctor" : "By treatment"}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {mode === "doctor" ? (
          <>
            <View style={styles.bookingField}>
              <Text style={styles.bookingLabel}>Select doctor</Text>
              <DoctorPicker
                doctors={doctors}
                selectedId={doctor.id}
                onSelect={pickDoctor}
              />
            </View>

            <View style={styles.bookingField}>
              <Text style={styles.bookingLabel}>
                Treatments this doctor offers
              </Text>
              {doctorTreatments.length > 0 ? (
                <TreatmentPicker
                  treatments={doctorTreatments}
                  selectedId={treatment.id}
                  onSelect={pickTreatment}
                />
              ) : (
                <Text style={styles.bookingOptionMeta}>
                  No treatments currently assigned to this doctor.
                </Text>
              )}
            </View>
          </>
        ) : (
          <>
            <View style={styles.bookingField}>
              <Text style={styles.bookingLabel}>Select treatment</Text>
              <TreatmentPicker
                treatments={treatments}
                selectedId={treatment.id}
                onSelect={pickTreatment}
              />
            </View>

            <View style={styles.bookingField}>
              <Text style={styles.bookingLabel}>
                Doctors who offer this treatment
              </Text>
              <DoctorPicker
                doctors={capableDoctors}
                selectedId={doctor.id}
                onSelect={pickDoctor}
              />
            </View>
          </>
        )}

        <View
          style={styles.bookingSchedule}
          onLayout={(e) => setScheduleY(e.nativeEvent.layout.y)}
        >
          {warning ? (
            <View style={styles.bookingWarning}>
              <MaterialDesignIcons
                name="alert-circle-outline"
                size={18}
                color={colors.tanDark}
              />
              <Text style={styles.bookingWarningText}>{warning}</Text>
            </View>
          ) : null}

          <Text style={styles.bookingLabel}>Schedule</Text>

          <View style={styles.bookingDayRow}>
            {days.map((d, i) => {
              const active = i === dayIndex;
              return (
                <Pressable
                  key={`${d.day}-${d.date}`}
                  style={[styles.bookingDay, active && styles.bookingDayActive]}
                  onPress={() => {
                    setDayIndex(i);
                    setSlot(null);
                    setWarning(null);
                  }}
                >
                  <Text style={styles.bookingDayName}>{d.day}</Text>
                  <Text style={styles.bookingDayDate}>{d.date}</Text>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.bookingSlotRow}>
            {TIME_SLOTS.map((t) => {
              const booked = bookedSlots.includes(t);
              const past = isSlotPast(t);
              const unavailable = booked || past;
              const active = t === slot && !unavailable;
              return (
                <Pressable
                  key={t}
                  disabled={unavailable}
                  style={[
                    styles.bookingSlot,
                    active && styles.bookingSlotActive,
                    unavailable && { opacity: 0.45 },
                  ]}
                  onPress={() => {
                    setSlot(t);
                    setWarning(null);
                  }}
                >
                  <Text
                    style={[
                      styles.bookingSlotText,
                      active && styles.bookingSlotTextActive,
                    ]}
                  >
                    {booked ? `${t} (Booked)` : t}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {canBookSelected ? (
          <View style={styles.bookingSummary}>
            <Text style={styles.bookingSummaryTitle}>{treatment.name}</Text>
            <Text style={styles.bookingSummaryDoctor}>{doctor.name}</Text>
            <Text style={styles.bookingSummaryDescription}>
              {treatment.description}
            </Text>
            <View style={styles.bookingSummaryMeta}>
              <Text style={styles.bookingSummaryMetaText}>
                {treatment.duration}
              </Text>
              <Text style={styles.bookingSummaryPrice}>{treatment.price}</Text>
              {slot ? (
                <Text style={styles.bookingSummaryMetaText}>
                  {selectedDay.day}, {selectedDay.date} {selectedDay.month} at{" "}
                  {slot}
                </Text>
              ) : null}
            </View>
          </View>
        ) : null}

        <Pressable
          style={[styles.bookingPrimary, !canBookSelected && { opacity: 0.5 }]}
          disabled={!canBookSelected}
          onPress={requestSchedule}
        >
          <Text style={styles.bookingPrimaryText}>Confirm appointment</Text>
        </Pressable>
      </ScrollView>

      <Modal
        visible={confirmOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setConfirmOpen(false)}
      >
        <View style={styles.bookingModalOverlay}>
          <View style={styles.bookingModalCard}>
            <Text style={styles.bookingModalTitle}>
              Confirm your appointment
            </Text>
            <View style={styles.bookingModalRow}>
              <Text style={styles.bookingModalLabel}>Doctor</Text>
              <Text style={styles.bookingModalValue}>{doctor.name}</Text>
            </View>
            <View style={styles.bookingModalRow}>
              <Text style={styles.bookingModalLabel}>Treatment</Text>
              <Text style={styles.bookingModalValue}>{treatment.name}</Text>
            </View>
            <View style={styles.bookingModalRow}>
              <Text style={styles.bookingModalLabel}>Date</Text>
              <Text style={styles.bookingModalValue}>
                {selectedDay.day}, {selectedDay.date} {selectedDay.month}
              </Text>
            </View>
            <View style={styles.bookingModalRow}>
              <Text style={styles.bookingModalLabel}>Time</Text>
              <Text style={styles.bookingModalValue}>{slot}</Text>
            </View>
            <Text style={styles.bookingModalHint}>
              Are you sure about these details?
            </Text>
            <View style={styles.bookingModalActions}>
              <Pressable
                style={styles.bookingModalCancel}
                onPress={() => setConfirmOpen(false)}
              >
                <Text style={styles.bookingModalCancelText}>Cancel</Text>
              </Pressable>
              <Pressable
                style={styles.bookingModalAccept}
                disabled={submitting}
                onPress={acceptBooking}
              >
                <Text style={styles.bookingModalAcceptText}>
                  {submitting ? "Booking…" : "Confirm"}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}

function DoctorPicker({
  doctors,
  selectedId,
  onSelect,
}: {
  doctors: Doctor[];
  selectedId: string;
  onSelect: (id: string) => void;
}) {
  return (
    <View style={styles.bookingOptions}>
      {doctors.map((d) => {
        const active = d.id === selectedId;
        return (
          <Pressable
            key={d.id}
            style={[styles.bookingOption, active && styles.bookingOptionActive]}
            onPress={() => onSelect(d.id)}
          >
            <View style={styles.bookingOptionText}>
              <Text style={styles.bookingOptionName}>{d.name}</Text>
              <Text style={styles.bookingOptionMeta}>{d.specialty}</Text>
            </View>
            <View
              style={[styles.bookingRadio, active && styles.bookingRadioActive]}
            />
          </Pressable>
        );
      })}
    </View>
  );
}

function TreatmentPicker({
  treatments,
  selectedId,
  onSelect,
}: {
  treatments: Treatment[];
  selectedId: string;
  onSelect: (id: string) => void;
}) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.bookingChips}
    >
      {treatments.map((t) => {
        const active = t.id === selectedId;
        return (
          <Pressable
            key={t.id}
            style={[styles.bookingChip, active && styles.bookingChipActive]}
            onPress={() => onSelect(t.id)}
          >
            <Text
              style={[
                styles.bookingChipText,
                active && styles.bookingChipTextActive,
              ]}
            >
              {t.name}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
