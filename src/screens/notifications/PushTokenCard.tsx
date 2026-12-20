import MaterialDesignIcons from "@react-native-vector-icons/material-design-icons";
import * as Device from "expo-device";
import { ActivityIndicator, Platform, Pressable, Text, View } from "react-native";
import {
  copyPushTokenToClipboard,
  type PushRegistrationResult,
} from "../../lib/notificationService";
import { notificationStyles as s } from "../../theme/styles/routes/notifications.styles";
import { colors } from "../../theme/tokens";
import { notify } from "../../utils/notify";

interface PushTokenCardProps {
  registration: PushRegistrationResult | null;
  registering: boolean;
  syncStatus: string | null;
  onRegister: () => Promise<void>;
}

const STATUS_LABELS: Record<string, string> = {
  registered: "Terdaftar",
  emulator: "Emulator / Simulator",
  denied: "Izin Ditolak",
  missing_project_id: "Project ID Kosong",
  expo_go_android: "Expo Go Android (SDK 58)",
  web_unsupported: "Browser Web",
  error: "Gagal Registrasi",
};

export function PushTokenCard({
  registration,
  registering,
  syncStatus,
  onRegister,
}: PushTokenCardProps) {
  const badgeStyle =
    registration?.status === "registered"
      ? s.badgeSuccess
      : registration
        ? s.badgeWarning
        : s.badgeNeutral;

  const handleCopyToken = async () => {
    if (!registration?.token) return;
    await copyPushTokenToClipboard(registration.token);
    notify("ExponentPushToken berhasil disalin ke clipboard.");
  };

  return (
    <View style={s.card}>
      <View style={s.cardHeaderRow}>
        <View style={s.cardTitleRow}>
          <MaterialDesignIcons
            name="cellphone-key"
            size={22}
            color={colors.tanDark}
          />
          <Text style={s.cardTitle}>Pendaftaran Token Push</Text>
        </View>
        <View style={[s.badge, badgeStyle]}>
          <Text style={s.badgeText}>
            {registration
              ? (STATUS_LABELS[registration.status] ?? registration.status)
              : "Belum Terdaftar"}
          </Text>
        </View>
      </View>

      <View style={s.metaGrid}>
        <Text style={s.metaText}>
          Perangkat Fisik (`Device.isDevice`):{" "}
          <Text style={s.metaStrong}>
            {Device.isDevice ? "Ya (Physical Device)" : "Tidak (Emulator/Web)"}
          </Text>
        </Text>
        <Text style={s.metaText}>
          Platform: <Text style={s.metaStrong}>{Platform.OS}</Text> · Izin:{" "}
          <Text style={s.metaStrong}>
            {registration?.permissionStatus ?? "belum dicek"}
          </Text>
        </Text>
        <Text style={s.metaText}>
          EAS Project ID:{" "}
          <Text style={s.metaStrong}>
            {registration?.projectId ?? "belum terkonfigurasi"}
          </Text>
        </Text>
      </View>

      <View style={s.tokenBox}>
        <Text style={s.tokenLabel}>Expo Push Token</Text>
        <Text selectable style={s.tokenValue}>
          {registration?.token ??
            "ExponentPushToken[belum-tersedia — klik Daftar Ulang Token di perangkat fisik]"}
        </Text>
      </View>

      {registration?.message ? (
        <View style={s.noticeBox}>
          <Text style={s.noticeText}>{registration.message}</Text>
        </View>
      ) : null}

      {syncStatus ? (
        <Text style={s.helperText}>{syncStatus}</Text>
      ) : null}

      <View style={s.buttonRow}>
        <Pressable
          accessibilityRole="button"
          style={({ pressed }) => [s.primaryBtn, pressed && s.primaryBtnPressed]}
          disabled={registering}
          onPress={onRegister}
        >
          {registering ? (
            <ActivityIndicator size="small" color={colors.white} />
          ) : (
            <MaterialDesignIcons name="refresh" size={18} color={colors.white} />
          )}
          <Text style={s.primaryBtnText}>
            {registering ? "Mendaftarkan..." : "Daftar Ulang Token"}
          </Text>
        </Pressable>

        {registration?.token ? (
          <Pressable
            accessibilityRole="button"
            style={s.secondaryBtn}
            onPress={handleCopyToken}
          >
            <MaterialDesignIcons
              name="content-copy"
              size={16}
              color={colors.inkSoft}
            />
            <Text style={s.secondaryBtnText}>Salin Token</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}
