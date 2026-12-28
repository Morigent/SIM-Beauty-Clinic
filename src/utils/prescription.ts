import type { PrescriptionItem } from "./api/types";

/** Renders a prescription array as a human-readable multi-line string. */
export function formatPrescriptionText(
  prescription: PrescriptionItem[] | null,
): string | null {
  if (!prescription || prescription.length === 0) return null;
  return prescription
    .map((item) => {
      const detail = [item.dose, item.frequency].filter(Boolean).join(" · ");
      const duration =
        item.duration_days != null ? `${item.duration_days} days` : "";
      const suffix = [detail, duration].filter(Boolean).join(" · ");
      return suffix ? `${item.name} — ${suffix}` : item.name;
    })
    .join("\n");
}
