import * as Clipboard from "expo-clipboard";
import { isRunningInExpoGo } from "expo";
import Constants from "expo-constants";
import * as Device from "expo-device";
import {
  AndroidImportance,
  cancelAllScheduledNotificationsAsync,
  cancelScheduledNotificationAsync,
  dismissAllNotificationsAsync,
  getAllScheduledNotificationsAsync,
  getExpoPushTokenAsync,
  getPermissionsAsync,
  requestPermissionsAsync,
  SchedulableTriggerInputTypes,
  scheduleNotificationAsync,
  setNotificationChannelAsync,
  setNotificationHandler,
  type NotificationRequest,
  type PermissionStatus,
} from "expo-notifications";
import { type Href } from "expo-router";
import { Platform } from "react-native";

export const DEFAULT_CHANNEL_ID = "default";

// Konfigurasi foreground notification handler pada level modul (di luar komponen React).
setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export type LuxeNotificationCategory = "booking" | "reminder" | "promo";

export interface LuxeNotificationData {
  screen?: string;
  id?: string;
  appointmentId?: string;
  treatmentId?: string;
  treatment?: string;
  doctorId?: string;
  category?: LuxeNotificationCategory;
  [key: string]: unknown;
}

export type PushRegistrationStatus =
  | "registered"
  | "emulator"
  | "denied"
  | "missing_project_id"
  | "expo_go_android"
  | "web_unsupported"
  | "error";

export interface PushRegistrationResult {
  ok: boolean;
  status: PushRegistrationStatus;
  token: string | null;
  permissionStatus: PermissionStatus | "undetermined";
  isPhysicalDevice: boolean;
  channelConfigured: boolean;
  projectId: string | null;
  message: string;
}

export interface NotificationEventLog {
  id: string;
  lifecycle: "foreground" | "background_tap" | "cold_start";
  title: string;
  body: string;
  targetRoute: string;
  data: Record<string, unknown>;
  receivedAt: string;
}

const VALID_BASE_ROUTES = new Set([
  "/",
  "/user",
  "/profile",
  "/notifications",
  "/doctor",
  "/doctors",
  "/sign-in",
  "/admin",
]);

let eventLogs: NotificationEventLog[] = [];
const eventListeners = new Set<() => void>();

export function recordNotificationEvent(entry: NotificationEventLog): void {
  eventLogs = [entry, ...eventLogs.filter((item) => item.id !== entry.id)].slice(
    0,
    10,
  );
  eventListeners.forEach((listener) => listener());
}

export function getNotificationEventLogs(): NotificationEventLog[] {
  return eventLogs;
}

export function subscribeNotificationLogs(listener: () => void): () => void {
  eventListeners.add(listener);
  return () => {
    eventListeners.delete(listener);
  };
}

/**
 * Memvalidasi `data.screen` dan membangun Href aman untuk Expo Router.
 * Jika `data?.screen` kosong atau tidak dikenal, mengembalikan `/`.
 */
export function resolveNotificationRoute(
  rawData: Record<string, unknown> | undefined | null,
): { href: Href; pathString: string } {
  const screenRaw =
    typeof rawData?.screen === "string" ? rawData.screen.trim() : "";

  if (!screenRaw) {
    return { href: "/" as Href, pathString: "/" };
  }

  const normalizedPath = screenRaw
    .replace(/^\/\([^)]+\)/, "")
    .split("?")[0]
    .replace(/\/+$/, "");
  const existingQuery = screenRaw.includes("?")
    ? screenRaw.split("?").slice(1).join("?")
    : "";
  const params = new URLSearchParams(existingQuery);
  const customId = typeof rawData?.id === "string" ? rawData.id.trim() : "";
  const treatmentParam =
    typeof rawData?.treatment === "string"
      ? rawData.treatment.trim()
      : typeof rawData?.treatmentId === "string"
        ? rawData.treatmentId.trim()
        : "";

  // Public specialist profile moved from /doctor?id=... to /doctors?id=...
  // /doctor is now the doctor portal; legacy detail payloads keep working.
  let basePath = normalizedPath === "" ? "/" : normalizedPath;
  if (basePath === "/doctor" && (customId || params.has("id"))) {
    basePath = "/doctors";
  }

  if (!VALID_BASE_ROUTES.has(basePath)) {
    return { href: "/" as Href, pathString: "/" };
  }

  if (basePath === "/doctors" && customId && !params.has("id")) {
    params.set("id", customId);
  } else if (basePath === "/user" && !params.has("treatment")) {
    const chosenTreatment = treatmentParam || customId;
    if (chosenTreatment) {
      params.set("treatment", chosenTreatment);
    }
  }

  const qs = params.toString();
  const pathString = qs ? `${basePath}?${qs}` : basePath;
  return { href: pathString as Href, pathString };
}

/**
 * Konfigurasi channel Android MAX agar banner, suara, dan getaran muncul.
 */
export async function ensureAndroidNotificationChannelAsync(): Promise<boolean> {
  if (Platform.OS !== "android") return false;
  await setNotificationChannelAsync(DEFAULT_CHANNEL_ID, {
    name: "LuxeDerm Clinic Notifications",
    description: "Pengingat jadwal treatment dan promo klinik LuxeDerm",
    importance: AndroidImportance.MAX,
    vibrationPattern: [0, 250, 250, 250],
    lightColor: "#C4A67E",
    sound: "default",
  });
  return true;
}

/**
 * Mengecek dan meminta izin notifikasi lokal/push tanpa error unhandled.
 */
export async function ensureLocalNotificationPermissionAsync(): Promise<{
  granted: boolean;
  status: PermissionStatus | "undetermined";
  channelConfigured: boolean;
}> {
  if (Platform.OS === "web") {
    return { granted: false, status: "undetermined", channelConfigured: false };
  }

  const channelConfigured = await ensureAndroidNotificationChannelAsync();
  const existing = await getPermissionsAsync();
  let finalStatus = existing.status;

  if (finalStatus !== "granted") {
    const requested = await requestPermissionsAsync();
    finalStatus = requested.status;
  }

  return {
    granted: finalStatus === "granted",
    status: finalStatus,
    channelConfigured,
  };
}

/**
 * Menjalankan tahapan registrasi Expo Push Token secara berurutan:
 * a) Cek Device.isDevice
 * b) Setup Notification Channel Android (MAX, vibrationPattern, sound default)
 * c) Cek & minta izin notifikasi
 * d) Ambil Expo Push Token menggunakan EAS projectId
 */
export async function registerForPushNotificationsAsync(): Promise<PushRegistrationResult> {
  if (Platform.OS === "web") {
    return {
      ok: false,
      status: "web_unsupported",
      token: null,
      permissionStatus: "undetermined",
      isPhysicalDevice: false,
      channelConfigured: false,
      projectId: null,
      message:
        "Registrasi Expo Push Token hanya tersedia di perangkat fisik Android/iOS (bukan browser Web).",
    };
  }

  // a) Cek perangkat fisik
  if (!Device.isDevice) {
    return {
      ok: false,
      status: "emulator",
      token: null,
      permissionStatus: "undetermined",
      isPhysicalDevice: false,
      channelConfigured: false,
      projectId: null,
      message:
        "Terdeteksi emulator/simulator. Push notification jarak jauh membutuhkan perangkat fisik (HP Android/iOS). Notifikasi lokal tetap bisa diuji.",
    };
  }

  try {
    // b) Konfigurasi saluran notifikasi Android terlebih dahulu
    const channelConfigured = await ensureAndroidNotificationChannelAsync();

    // c) Cek izin saat ini dan minta bila belum granted
    const { status: existingStatus } = await getPermissionsAsync();
    let finalStatus = existingStatus;
    if (finalStatus !== "granted") {
      const { status: requestedStatus } = await requestPermissionsAsync();
      finalStatus = requestedStatus;
    }

    if (finalStatus !== "granted") {
      return {
        ok: false,
        status: "denied",
        token: null,
        permissionStatus: finalStatus,
        isPhysicalDevice: true,
        channelConfigured,
        projectId: null,
        message:
          "Izin notifikasi ditolak oleh pengguna. Aktifkan izin notifikasi di pengaturan perangkat untuk menerima push notification.",
      };
    }

    // Catatan Expo SDK 53+: remote push Android tidak lagi didukung di Expo Go.
    if (isRunningInExpoGo() && Platform.OS === "android") {
      return {
        ok: false,
        status: "expo_go_android",
        token: null,
        permissionStatus: finalStatus,
        isPhysicalDevice: true,
        channelConfigured,
        projectId: null,
        message:
          "Anda menjalankan Expo Go di Android (SDK 58). Sejak SDK 53, remote push Android memerlukan Development Build (`npx expo run:android` / EAS dev build). Notifikasi lokal & terjadwal tetap berfungsi penuh.",
      };
    }

    // d) Ambil projectId dari Constants atau env, lalu fetch ExpoPushToken
    const rawProjectId =
      Constants?.expoConfig?.extra?.eas?.projectId ??
      Constants?.easConfig?.projectId ??
      process.env.EXPO_PUBLIC_EAS_PROJECT_ID;
    const projectId =
      typeof rawProjectId === "string" && rawProjectId.trim().length > 0
        ? rawProjectId.trim()
        : null;

    if (!projectId) {
      return {
        ok: false,
        status: "missing_project_id",
        token: null,
        permissionStatus: finalStatus,
        isPhysicalDevice: true,
        channelConfigured,
        projectId: null,
        message:
          "EAS projectId belum terkonfigurasi di app.json (extra.eas.projectId). Jalankan `npx eas-cli@latest init` atau isi EXPO_PUBLIC_EAS_PROJECT_ID di .env untuk mengambil ExponentPushToken.",
      };
    }

    const tokenResponse = await getExpoPushTokenAsync({
      projectId,
    });

    return {
      ok: true,
      status: "registered",
      token: tokenResponse.data,
      permissionStatus: finalStatus,
      isPhysicalDevice: true,
      channelConfigured,
      projectId,
      message: "Push token berhasil didaftarkan.",
    };
  } catch (err) {
    return {
      ok: false,
      status: "error",
      token: null,
      permissionStatus: "undetermined",
      isPhysicalDevice: Device.isDevice,
      channelConfigured: Platform.OS === "android",
      projectId: null,
      message:
        err instanceof Error
          ? `Gagal mengambil Expo Push Token: ${err.message}`
          : "Terjadi kesalahan saat mendaftarkan push notification.",
    };
  }
}

export async function copyPushTokenToClipboard(token: string): Promise<boolean> {
  await Clipboard.setStringAsync(token);
  return true;
}

/**
 * 1) Memicu notifikasi lokal instan (trigger: null).
 */
export async function triggerInstantNotification(options?: {
  title?: string;
  body?: string;
  data?: LuxeNotificationData;
}): Promise<string> {
  const permission = await ensureLocalNotificationPermissionAsync();
  if (!permission.granted) {
    throw new Error(
      Platform.OS === "web"
        ? "Notifikasi lokal native hanya berjalan di Android/iOS (Expo Go / Development Build)."
        : "Izin notifikasi belum diberikan.",
    );
  }

  return scheduleNotificationAsync({
    content: {
      title: options?.title ?? "Reservasi LuxeDerm Siap!",
      body:
        options?.body ??
        "Slot treatment HydraFacial Glowing Anda menunggu konfirmasi di LuxeDerm Kemang.",
      sound: true,
      data: options?.data ?? {
        screen: "/user",
        id: "hydrafacial",
        category: "booking",
      },
    },
    trigger: null,
  });
}

/**
 * 2a) Menjadwalkan notifikasi berulang harian menggunakan SchedulableTriggerInputTypes.DAILY.
 */
export async function scheduleDailySkincareReminder(options: {
  hour: number;
  minute: number;
  title?: string;
  body?: string;
  data?: LuxeNotificationData;
}): Promise<string> {
  const permission = await ensureLocalNotificationPermissionAsync();
  if (!permission.granted) {
    throw new Error("Izin notifikasi belum diberikan.");
  }

  const safeHour = Math.min(23, Math.max(0, Math.floor(options.hour)));
  const safeMinute = Math.min(59, Math.max(0, Math.floor(options.minute)));

  return scheduleNotificationAsync({
    content: {
      title: options.title ?? "Waktunya Skincare Routine ✨",
      body:
        options.body ??
        "Jangan lupa bersihkan wajah dan aplikasikan serum malam Anda, atau jadwalkan konsultasi rutin.",
      sound: true,
      data: options.data ?? {
        screen: "/notifications",
        id: "daily-skincare",
        category: "reminder",
      },
    },
    trigger: {
      type: SchedulableTriggerInputTypes.DAILY,
      channelId: DEFAULT_CHANNEL_ID,
      hour: safeHour,
      minute: safeMinute,
    },
  });
}

/**
 * 2b) Menjadwalkan notifikasi berinterval detik (bisa sekali atau repeats: true).
 */
export async function scheduleTimedReminder(options: {
  seconds: number;
  repeats?: boolean;
  title?: string;
  body?: string;
  data?: LuxeNotificationData;
}): Promise<string> {
  const permission = await ensureLocalNotificationPermissionAsync();
  if (!permission.granted) {
    throw new Error("Izin notifikasi belum diberikan.");
  }

  const repeats = Boolean(options.repeats);
  const minSeconds = repeats && Platform.OS === "ios" ? 60 : 1;
  const seconds = Math.max(minSeconds, Math.round(options.seconds));

  return scheduleNotificationAsync({
    content: {
      title: options.title ?? "Pengingat Konsultasi LuxeDerm",
      body:
        options.body ??
        "Ketuk notifikasi ini untuk langsung menuju halaman detail dokter spesialis kami.",
      sound: true,
      data: options.data ?? {
        screen: "/doctors",
        id: "ava",
        category: "reminder",
      },
    },
    trigger: {
      type: SchedulableTriggerInputTypes.TIME_INTERVAL,
      channelId: DEFAULT_CHANNEL_ID,
      seconds,
      repeats,
    },
  });
}

/**
 * Integrasi langsung dengan alur konfirmasi booking LuxeDerm.
 */
export async function notifyBookingConfirmed(options: {
  doctorName: string;
  treatmentName: string;
  doctorId: string;
  treatmentId: string;
  startsAt: Date;
}): Promise<{ confirmationId: string | null; reminderId: string | null }> {
  if (Platform.OS === "web") {
    return { confirmationId: null, reminderId: null };
  }

  try {
    const permission = await ensureLocalNotificationPermissionAsync();
    if (!permission.granted) {
      return { confirmationId: null, reminderId: null };
    }

    const confirmationId = await scheduleNotificationAsync({
      content: {
        title: "Booking Terkonfirmasi — LuxeDerm ✨",
        body: `${options.treatmentName} bersama ${options.doctorName} berhasil dijadwalkan.`,
        sound: true,
        data: {
          screen: "/user",
          treatmentId: options.treatmentId,
          doctorId: options.doctorId,
          category: "booking",
        },
      },
      trigger: null,
    });

    let reminderId: string | null = null;
    const oneHourBeforeMs = options.startsAt.getTime() - 60 * 60 * 1000;
    if (oneHourBeforeMs > Date.now() + 5000) {
      reminderId = await scheduleNotificationAsync({
        content: {
          title: "Pengingat Treatment 1 Jam Lagi",
          body: `Bersiap untuk ${options.treatmentName} dengan ${options.doctorName}.`,
          sound: true,
          data: {
            screen: "/user",
            treatmentId: options.treatmentId,
            doctorId: options.doctorId,
            category: "reminder",
          },
        },
        trigger: {
          type: SchedulableTriggerInputTypes.DATE,
          channelId: DEFAULT_CHANNEL_ID,
          date: new Date(oneHourBeforeMs),
        },
      });
    }

    return { confirmationId, reminderId };
  } catch {
    return { confirmationId: null, reminderId: null };
  }
}

export async function getScheduledNotificationsAsync(): Promise<
  NotificationRequest[]
> {
  if (Platform.OS === "web") return [];
  return getAllScheduledNotificationsAsync();
}

/**
 * Membatalkan satu notifikasi terjadwal spesifik berdasarkan notificationId tanpa menghapus antrean lain.
 */
export async function cancelNotificationById(
  notificationId: string,
): Promise<void> {
  if (Platform.OS === "web") return;
  await cancelScheduledNotificationAsync(notificationId);
}

/**
 * Membatalkan seluruh jadwal notifikasi dan membersihkan banner yang sudah tampil.
 */
export async function clearAllNotificationsAsync(): Promise<void> {
  if (Platform.OS === "web") return;
  await cancelAllScheduledNotificationsAsync();
  await dismissAllNotificationsAsync();
}

export interface PushTestExample {
  label: string;
  description: string;
  payload: {
    to: string;
    sound: "default";
    title: string;
    body: string;
    data: LuxeNotificationData;
  };
}

export function buildPushTestExamples(token: string | null): PushTestExample[] {
  const targetToken = token ?? "ExponentPushToken[xxxxxxxxxxxxxxxxxxxxxx]";
  return [
    {
      label: "Arahkan ke Booking Treatment (/user)",
      description:
        "Membuka tab Book Treatment langsung dengan treatment terpilih.",
      payload: {
        to: targetToken,
        sound: "default",
        title: "Promo HydraFacial Khusus Anda ✨",
        body: "Slot eksklusif tersedia hari ini. Ketuk untuk langsung reservasi!",
        data: {
          screen: "/user",
          id: "hydrafacial",
          treatmentId: "hydrafacial",
          category: "booking",
        },
      },
    },
    {
      label: "Arahkan ke Detail Dokter (/doctors)",
      description: "Membuka profil dokter Dr. Ava Chen dari notifikasi.",
      payload: {
        to: targetToken,
        sound: "default",
        title: "Jadwal Baru Dr. Ava Chen",
        body: "Konsultasi estetika tersedia besok pukul 10:00 WIB.",
        data: {
          screen: "/doctors",
          id: "ava",
          doctorId: "ava",
          category: "reminder",
        },
      },
    },
    {
      label: "Fallback ke Beranda (/)",
      description:
        "Contoh payload tanpa field screen — aplikasi aman diarahkan ke beranda (/).",
      payload: {
        to: targetToken,
        sound: "default",
        title: "Info Klinik LuxeDerm",
        body: "Selamat datang di layanan perawatan kulit LuxeDerm Kemang.",
        data: {
          id: "general-info",
          category: "promo",
        },
      },
    },
  ];
}
