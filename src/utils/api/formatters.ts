export function formatIdr(amount: number): string {
  return `Rp ${Math.round(amount)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".")}`;
}

export function formatClinicHours(
  openingHours: Record<string, string[][]>,
): string {
  const mon = openingHours.mon?.[0];
  const sat = openingHours.sat?.[0];
  const parts: string[] = [];
  if (mon?.length === 2) parts.push(`Mon–Fri ${mon[0]}–${mon[1]}`);
  if (sat?.length === 2) parts.push(`Sat ${sat[0]}–${sat[1]}`);
  return parts.join(" · ") || "By appointment";
}

export function formatLocalDateOnly(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}
