import * as Device from "expo-device";
import { Platform } from "react-native";
import { supabase } from "../supabase";

export interface PushTokenRecord {
  id: string;
  expo_push_token: string;
  platform: string;
  device_name: string | null;
  updated_at: string;
}

export interface SyncPushTokenResult {
  synced: boolean;
  requiresAuth?: boolean;
  message: string;
}

/**
 * Menyimpan / memperbarui ExponentPushToken milik user login ke tabel Supabase `push_tokens`.
 */
export async function syncPushTokenToSupabase(
  expoPushToken: string,
): Promise<SyncPushTokenResult> {
  try {
    const { data, error: authError } = await supabase.auth.getUser();
    if (authError || !data.user) {
      return {
        synced: false,
        requiresAuth: true,
        message:
          "Token belum disimpan ke Supabase karena Anda belum login. Silakan masuk terlebih dahulu jika ingin menyinkronkan ke backend.",
      };
    }

    const platform =
      Platform.OS === "ios" || Platform.OS === "android" ? Platform.OS : "web";
    const deviceName = Device.modelName ?? Device.osName ?? "Mobile Device";

    const { error } = await supabase.from("push_tokens").upsert(
      {
        user_id: data.user.id,
        expo_push_token: expoPushToken,
        platform,
        device_name: deviceName,
      },
      { onConflict: "user_id,expo_push_token" },
    );

    if (error) {
      return {
        synced: false,
        message: `Gagal menyimpan token ke Supabase: ${error.message}`,
      };
    }

    return {
      synced: true,
      message: "Token berhasil disinkronkan ke tabel Supabase push_tokens.",
    };
  } catch (err) {
    return {
      synced: false,
      message:
        err instanceof Error
          ? `Sinkronisasi Supabase gagal: ${err.message}`
          : "Sinkronisasi Supabase gagal.",
    };
  }
}

export async function loadSavedPushTokens(): Promise<PushTokenRecord[]> {
  try {
    const { data: userRes } = await supabase.auth.getUser();
    if (!userRes.user) return [];

    const { data, error } = await supabase
      .from("push_tokens")
      .select("id, expo_push_token, platform, device_name, updated_at")
      .order("updated_at", { ascending: false });

    if (error) return [];
    return (data ?? []) as PushTokenRecord[];
  } catch {
    return [];
  }
}
