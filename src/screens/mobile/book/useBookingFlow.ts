import { router, useFocusEffect } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { useAuthSession } from "../../../utils/api/authApi";
import {
  cancelAppointment,
  createAppointment,
  loadUpcomingAppointment,
} from "../../../utils/api/bookingApi";
import { loadCatalog, loadPrimaryClinic } from "../../../utils/api/catalogApi";
import type {
  Appointment,
  Clinic,
  Doctor,
  Treatment,
} from "../../../utils/api/types";
import { notifyBookingConfirmed } from "../../../lib/notificationService";
import { exportAppointmentPdf } from "../../../utils/device";
import { notify } from "../../../utils/notify";
import { formatStartsAt, nextBookingDays } from "./bookingHelpers";
import { useDoctorScheduleSlots } from "./useDoctorScheduleSlots";

export type BookingMode = "doctor" | "treatment";

export function useBookingFlow(
  requestedTreatment: string,
  onScrollToSchedule: () => void,
) {
  const session = useAuthSession();
  const userId = session?.userId;

  const [mode, setMode] = useState<BookingMode>(() =>
    requestedTreatment ? "treatment" : "doctor",
  );
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [treatments, setTreatments] = useState<Treatment[]>([]);
  const [clinic, setClinic] = useState<Clinic | null>(null);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState<string | null>(null);
  const [doctorId, setDoctorId] = useState("");
  const [treatmentId, setTreatmentId] = useState("");
  const [dayIndex, setDayIndex] = useState(0);
  const [slot, setSlot] = useState<string | null>(null);
  const [slotRefresh, setSlotRefresh] = useState(0);
  const [reloadKey, setReloadKey] = useState(0);
  const [loaded, setLoaded] = useState<{
    userId: string;
    appointment: Appointment | null;
  } | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [warning, setWarning] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);

  useEffect(() => {
    let cancelled = false;
    Promise.all([loadCatalog(), loadPrimaryClinic()])
      .then(([catalog, primaryClinic]) => {
        if (cancelled) return;
        setDoctors(catalog.doctors);
        setTreatments(catalog.treatments);
        setClinic(primaryClinic);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setCatalogError(
          err instanceof Error
            ? err.message
            : "Failed to load catalog from Supabase.",
        );
      })
      .finally(() => {
        if (!cancelled) setCatalogLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const [appliedParam, setAppliedParam] = useState("");
  if (
    requestedTreatment &&
    requestedTreatment !== appliedParam &&
    treatments.some((t) => t.id === requestedTreatment)
  ) {
    setAppliedParam(requestedTreatment);
    setMode("treatment");
    setTreatmentId(requestedTreatment);
    setDoctorId("");
    setSlot(null);
  }

  useFocusEffect(
    useCallback(() => {
      if (!userId) return;
      let cancelled = false;
      loadUpcomingAppointment()
        .then((next) => {
          if (!cancelled) setLoaded({ userId, appointment: next });
        })
        .catch((error: Error) => {
          if (!cancelled) notify(error.message);
        });
      return () => {
        cancelled = true;
      };
    }, [userId]),
  );

  const doctor = doctors.find((d) => d.id === doctorId);
  const treatment = treatments.find((t) => t.id === treatmentId);
  const doctorTreatments = doctor
    ? treatments.filter((t) => doctor.treatmentIds.includes(t.id))
    : [];
  const capableDoctors = treatment
    ? doctors.filter((d) => d.treatmentIds.includes(treatment.id))
    : [];
  const canBookSelected = Boolean(
    doctor && treatment && doctorTreatments.some((t) => t.id === treatment.id),
  );

  const invalidateSlotIfTaken = useCallback(
    (practiceSlots: string[], takenSlots: string[]) => {
      setSlot((current) =>
        current &&
        (!practiceSlots.includes(current) || takenSlots.includes(current))
          ? null
          : current,
      );
    },
    [],
  );

  const slotState = useDoctorScheduleSlots(
    canBookSelected && doctor ? doctor.id : "",
    dayIndex,
    slotRefresh,
    invalidateSlotIfTaken,
  );

  const appointment = loaded && loaded.userId === userId ? loaded.appointment : null;
  const days = nextBookingDays(10);
  const selectedDay = days[dayIndex] ?? days[0];

  const pickDoctor = (id: string) => {
    const next = doctors.find((d) => d.id === id);
    if (!next) return;
    setDoctorId(next.id);
    if (treatment && !next.treatmentIds.includes(treatment.id)) {
      setTreatmentId("");
    }
    setSlot(null);
    setWarning(null);
  };

  const pickTreatment = (id: string) => {
    setTreatmentId(id);
    if (doctor && !doctor.treatmentIds.includes(id)) {
      setDoctorId("");
    }
    setSlot(null);
    setWarning(null);
  };

  const requestSchedule = () => {
    if (!canBookSelected) {
      setWarning("Choose both a specialist and treatment first.");
      return;
    }
    if (!slot) {
      setWarning("Select a time slot to continue.");
      onScrollToSchedule();
      return;
    }
    setConfirmOpen(true);
  };

  const acceptBooking = async () => {
    if (
      !slot ||
      submitting ||
      session === undefined ||
      !canBookSelected ||
      !doctor ||
      !treatment
    ) {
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
      slotState.setNowMs(Date.now());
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
      onScrollToSchedule();
      return;
    }

    const next = await loadUpcomingAppointment().catch((e: Error) => {
      notify(e.message);
      return null;
    });
    setLoaded({ userId: session.userId, appointment: next });
    setSlot(null);
    setWarning(null);
    void notifyBookingConfirmed({
      doctorName: doctor.name,
      treatmentName: treatment.name,
      doctorId: doctor.id,
      treatmentId: treatment.id,
      startsAt,
    });
  };

  const handleCancelUpcoming = async () => {
    if (!userId || !appointment) return;
    const error = await cancelAppointment(appointment.id);
    if (error) {
      notify(error);
      return;
    }
    setLoaded({ userId, appointment: null });
    setSlotRefresh((n) => n + 1);
  };

  const appointmentDoctor = appointment
    ? doctors.find((d) => d.id === appointment.doctorId)
    : null;
  const appointmentTreatment = appointment
    ? treatments.find((t) => t.id === appointment.treatmentId)
    : null;

  const handleShareBookingPdf = async () => {
    if (
      exportingPdf ||
      !appointment ||
      !appointmentDoctor ||
      !appointmentTreatment
    ) {
      return;
    }
    setExportingPdf(true);
    const err = await exportAppointmentPdf({
      clinic,
      patientEmail: session?.email ?? null,
      doctorName: appointmentDoctor.name,
      doctorSpecialty: appointmentDoctor.specialty,
      treatmentName: appointmentTreatment.name,
      treatmentDuration: appointmentTreatment.duration,
      treatmentPrice: appointmentTreatment.price,
      startsAtLabel: formatStartsAt(appointment.startsAt),
      status: appointment.status,
    });
    setExportingPdf(false);
    if (err) notify(err);
  };

  return {
    mode,
    setMode,
    doctors,
    treatments,
    clinic,
    catalogLoading,
    catalogError,
    retryInitialData: () => {
      setCatalogLoading(true);
      setCatalogError(null);
      setReloadKey((n) => n + 1);
    },
    doctor,
    treatment,
    doctorTreatments,
    capableDoctors,
    canBookSelected,
    pickDoctor,
    pickTreatment,
    days,
    dayIndex,
    selectedDay,
    selectDay: (index: number) => {
      setDayIndex(index);
      setSlot(null);
      setWarning(null);
    },
    slot,
    selectSlot: (time: string) => {
      setSlot(time);
      setWarning(null);
    },
    scheduleSlots: slotState.scheduleSlots,
    bookedSlots: slotState.bookedSlots,
    slotsLoading: slotState.slotsLoading,
    nowMs: slotState.nowMs,
    warning,
    confirmOpen,
    setConfirmOpen,
    submitting,
    requestSchedule,
    acceptBooking,
    appointment,
    appointmentDoctor,
    appointmentTreatment,
    exportingPdf,
    handleShareBookingPdf,
    handleCancelUpcoming,
  };
}
