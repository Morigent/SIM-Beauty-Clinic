import { useEffect, useState } from "react";
import {
  loadBookedSlots,
  loadDoctorScheduleSlots,
} from "../../../utils/api/bookingApi";
import { notify } from "../../../utils/notify";

export function useDoctorScheduleSlots(
  activeDoctorId: string,
  dayIndex: number,
  slotRefresh: number,
  onInvalidateSelectedSlot: (
    practiceSlots: string[],
    takenSlots: string[],
  ) => void,
) {
  const [scheduleSlots, setScheduleSlots] = useState<string[]>([]);
  const [bookedSlots, setBookedSlots] = useState<string[]>([]);
  const [loadedSlotKey, setLoadedSlotKey] = useState("");
  const [nowMs, setNowMs] = useState(() => Date.now());

  const currentSlotKey = activeDoctorId
    ? `${activeDoctorId}:${dayIndex}:${slotRefresh}`
    : "";
  const slotsLoading =
    Boolean(currentSlotKey) && loadedSlotKey !== currentSlotKey;

  useEffect(() => {
    if (!activeDoctorId || !currentSlotKey) return;
    let cancelled = false;
    const targetDate = new Date();
    targetDate.setDate(targetDate.getDate() + dayIndex);

    Promise.all([
      loadDoctorScheduleSlots(activeDoctorId, targetDate),
      loadBookedSlots(activeDoctorId, targetDate),
    ])
      .then(([practiceSlots, taken]) => {
        if (cancelled) return;
        setScheduleSlots(practiceSlots);
        setBookedSlots(taken);
        setNowMs(Date.now());
        onInvalidateSelectedSlot(practiceSlots, taken);
      })
      .catch((error: Error) => {
        if (!cancelled) notify(error.message);
      })
      .finally(() => {
        if (!cancelled) setLoadedSlotKey(currentSlotKey);
      });

    return () => {
      cancelled = true;
    };
  }, [activeDoctorId, currentSlotKey, dayIndex, onInvalidateSelectedSlot]);

  return { scheduleSlots, bookedSlots, slotsLoading, nowMs, setNowMs };
}
