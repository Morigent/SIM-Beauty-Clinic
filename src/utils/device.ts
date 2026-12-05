import {
  Contact,
  ContactField,
  requestPermissionsAsync as requestContactsPermissionsAsync,
} from "expo-contacts";
import * as Location from "expo-location";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import { Linking, Platform } from "react-native";
import {
  findNearestClinics,
  type Clinic,
  type NearestClinic,
} from "./data";

export type ClinicLocationResult =
  | {
      ok: true;
      location: Location.LocationObject;
      clinic: NearestClinic | null;
    }
  | {
      ok: false;
      error: string;
    };

/**
 * Requests foreground GPS permission, reads the device coordinates, and
 * queries Supabase's `nearest_clinics` RPC for the clinic distance.
 */
export async function requestClinicDistance(): Promise<ClinicLocationResult> {
  try {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== "granted") {
      return {
        ok: false,
        error:
          "Location permission was denied. You can still view the clinic address and open Maps.",
      };
    }

    const location = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });
    const nearest = await findNearestClinics(
      location.coords.latitude,
      location.coords.longitude,
    );

    return {
      ok: true,
      location,
      clinic: nearest[0] ?? null,
    };
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error
          ? err.message
          : "Unable to read current location. Make sure GPS is enabled.",
    };
  }
}

/** Opens the clinic coordinates in the device's default Maps application. */
export async function openClinicInMaps(
  clinic: Pick<Clinic, "name" | "address" | "lat" | "lng">,
): Promise<string | null> {
  const label = encodeURIComponent(clinic.name);
  const query = `${clinic.lat},${clinic.lng}`;
  const url =
    Platform.OS === "ios"
      ? `maps:0,0?q=${label}@${query}`
      : Platform.OS === "android"
        ? `geo:${query}?q=${query}(${label})`
        : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
            `${query} (${clinic.address})`,
          )}`;

  const supported = await Linking.canOpenURL(url).catch(() => false);
  const target = supported
    ? url
    : `https://www.google.com/maps/search/?api=1&query=${query}`;

  try {
    await Linking.openURL(target);
    return null;
  } catch (err) {
    return err instanceof Error ? err.message : "Could not open Maps app.";
  }
}

export type PickContactResult =
  | { ok: true; name: string; phone: string; warning?: string }
  | { ok: false; canceled: true }
  | { ok: false; canceled: false; error: string };

/**
 * Requests device contacts permission and opens the native contact picker
 * so the patient can populate their emergency contact fields.
 */
export async function pickDeviceEmergencyContact(): Promise<PickContactResult> {
  if (Platform.OS === "web") {
    return {
      ok: false,
      canceled: false,
      error: "Picking from device contacts is only supported on Android and iOS.",
    };
  }

  try {
    const { status } = await requestContactsPermissionsAsync();
    if (status !== "granted") {
      return {
        ok: false,
        canceled: false,
        error:
          "Contacts permission was denied. You can still type the emergency contact manually.",
      };
    }

    const selected = await Contact.presentPicker();
    if (!selected) {
      return { ok: false, canceled: true };
    }

    const details = await selected.getDetails([
      ContactField.FULL_NAME,
      ContactField.GIVEN_NAME,
      ContactField.FAMILY_NAME,
      ContactField.PHONES,
    ]);

    const name =
      details.fullName?.trim() ||
      [details.givenName, details.familyName]
        .filter(Boolean)
        .join(" ")
        .trim();
    const phone = details.phones?.[0]?.number?.trim() ?? "";

    if (!name && !phone) {
      return {
        ok: false,
        canceled: false,
        error: "The selected contact has no name or phone number.",
      };
    }

    return {
      ok: true,
      name,
      phone,
      warning: phone
        ? undefined
        : "Selected contact does not have a phone number; please fill in the phone field.",
    };
  } catch (err) {
    return {
      ok: false,
      canceled: false,
      error:
        err instanceof Error
          ? err.message
          : "Unable to read selected contact.",
    };
  }
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export interface AppointmentPdfPayload {
  clinic: Clinic | null;
  patientEmail: string | null;
  doctorName: string;
  doctorSpecialty: string;
  treatmentName: string;
  treatmentDuration: string;
  treatmentPrice: string;
  startsAtLabel: string;
  status: string;
}

/**
 * Generates an appointment confirmation PDF via `expo-print` and shares it
 * using the native share sheet via `expo-sharing`.
 */
export async function exportAppointmentPdf(
  payload: AppointmentPdfPayload,
): Promise<string | null> {
  const clinicName = escapeHtml(payload.clinic?.name ?? "LuxeDerm Clinic");
  const clinicAddress = escapeHtml(
    payload.clinic?.address ?? "South Jakarta",
  );
  const clinicPhone = escapeHtml(payload.clinic?.phone ?? "-");
  const html = `<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <style>
      body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; background: #F6F1EB; color: #2B2B27; padding: 32px; }
      .card { background: #FFFFFF; border: 1px solid #34342C; border-bottom: 4px solid #34342C; border-radius: 8px; padding: 24px; max-width: 560px; margin: 0 auto; }
      .brand { font-size: 24px; font-weight: 700; color: #2B2B27; margin: 0 0 4px; }
      .sub { color: #6B645D; font-size: 13px; margin: 0 0 20px; }
      .pill { display: inline-block; background: #E9D0C4; color: #B08F63; padding: 4px 12px; border-radius: 999px; font-size: 12px; font-weight: 600; text-transform: capitalize; margin-bottom: 16px; }
      .row { display: flex; justify-content: space-between; border-bottom: 1px solid #EFE5DD; padding: 10px 0; font-size: 14px; }
      .label { color: #9A928A; }
      .value { font-weight: 600; color: #2B2B27; text-align: right; }
      .footer { margin-top: 20px; font-size: 12px; color: #6B645D; line-height: 1.5; }
    </style>
  </head>
  <body>
    <div class="card">
      <h1 class="brand">${clinicName}</h1>
      <p class="sub">Appointment Confirmation Slip</p>
      <div class="pill">${escapeHtml(payload.status.replace("_", " "))}</div>
      <div class="row"><span class="label">Patient</span><span class="value">${escapeHtml(payload.patientEmail ?? "Guest")}</span></div>
      <div class="row"><span class="label">Treatment</span><span class="value">${escapeHtml(payload.treatmentName)}</span></div>
      <div class="row"><span class="label">Doctor</span><span class="value">${escapeHtml(payload.doctorName)} (${escapeHtml(payload.doctorSpecialty)})</span></div>
      <div class="row"><span class="label">Schedule</span><span class="value">${escapeHtml(payload.startsAtLabel)}</span></div>
      <div class="row"><span class="label">Duration</span><span class="value">${escapeHtml(payload.treatmentDuration)}</span></div>
      <div class="row"><span class="label">Estimated Price</span><span class="value">${escapeHtml(payload.treatmentPrice)}</span></div>
      <div class="footer">
        <strong>Location:</strong> ${clinicAddress}<br />
        <strong>Phone:</strong> ${clinicPhone}<br />
        Please arrive 10 minutes before your scheduled slot.
      </div>
    </div>
  </body>
</html>`;

  try {
    if (Platform.OS === "web") {
      await Print.printAsync({ html });
      return null;
    }

    const { uri } = await Print.printToFileAsync({ html });
    const canShare = await Sharing.isAvailableAsync();
    if (!canShare) {
      return `PDF saved to ${uri}, but sharing is unavailable on this device.`;
    }

    await Sharing.shareAsync(uri, {
      mimeType: "application/pdf",
      dialogTitle: "Share LuxeDerm Appointment",
      UTI: "com.adobe.pdf",
    });
    return null;
  } catch (err) {
    return err instanceof Error
      ? err.message
      : "Failed to generate or share booking PDF.";
  }
}
