export interface DayOption {
  day: string;
  date: number;
  month: string;
  isToday: boolean;
}

export interface SlotGroup {
  key: "morning" | "afternoon" | "evening";
  label: string;
  slots: string[];
}

export function formatStartsAt(iso: string): string {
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

export function nextBookingDays(count = 10): DayOption[] {
  return Array.from({ length: count }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return {
      day: d.toLocaleDateString(undefined, { weekday: "short" }),
      date: d.getDate(),
      month: d.toLocaleDateString(undefined, { month: "short" }),
      isToday: i === 0,
    };
  });
}

export function groupSlotsByPeriod(slots: string[]): SlotGroup[] {
  const morning: string[] = [];
  const afternoon: string[] = [];
  const evening: string[] = [];

  for (const time of slots) {
    const hour = Number(time.split(":")[0]);
    if (hour < 12) morning.push(time);
    else if (hour < 17) afternoon.push(time);
    else evening.push(time);
  }

  return [
    { key: "morning" as const, label: "Morning", slots: morning },
    { key: "afternoon" as const, label: "Afternoon", slots: afternoon },
    { key: "evening" as const, label: "Evening", slots: evening },
  ].filter((group) => group.slots.length > 0);
}

export function isSlotPast(
  time: string,
  dayIndex: number,
  nowMs: number,
): boolean {
  if (dayIndex !== 0) return false;
  const [hours, minutes] = time.split(":").map(Number);
  const candidate = new Date(nowMs);
  candidate.setHours(hours, minutes, 0, 0);
  return candidate.getTime() <= nowMs;
}
