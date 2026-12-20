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
  registered: "Connected",
  emulator: "Simulator",
  denied: "Permission Denied",
  missing_project_id: "Missing Project ID",
  expo_go_android: "Expo Go (Local Only)",
  web_unsupported: "Web Preview",
  error: "Unavailable",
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
    notify("Push token copied to clipboard.");
  };

  return (
    <View style={s.sectionWrap}>
      <View>
        <Text style={s.eyebrow}>Device Setup</Text>
        <Text style={s.sectionTitle}>Push Notifications</Text>
      </View>

      <View style={s.card}>
        <View style={s.cardTopRow}>
          <View style={s.studioTag}>
            <View style={s.studioDot} />
            <Text style={s.studioLabel}>Expo Push Registration</Text>
          </View>
          <View style={[s.badge, badgeStyle]}>
            <Text style={s.badgeText}>
              {registration
                ? (STATUS_LABELS[registration.status] ?? registration.status)
                : "Checking..."}
            </Text>
          </View>
        </View>

        <View style={s.metaList}>
          <View style={s.metaRow}>
            <Text style={s.metaLabel}>Device Mode</Text>
            <Text style={s.metaValue}>
              {Device.isDevice ? "Physical Device" : "Emulator / Web"}
            </Text>
          </View>
          <View style={s.metaRow}>
            <Text style={s.metaLabel}>Platform & Permission</Text>
            <Text style={s.metaValue}>
              {Platform.OS} · {registration?.permissionStatus ?? "checking"}
            </Text>
          </View>
          <View style={s.metaRow}>
            <Text style={s.metaLabel}>EAS Project ID</Text>
            <Text style={s.metaValue} numberOfLines={1}>
              {registration?.projectId ?? "Not set"}
            </Text>
          </View>
        </View>

        <View style={s.tokenBox}>
          <Text style={s.tokenLabel}>ExponentPushToken</Text>
          <Text selectable style={s.tokenValue}>
            {registration?.token ??
              "Available on a physical Android/iOS device with EAS Development or Preview build."}
          </Text>
        </View>

        {registration?.message ? (
          <View style={s.bannerBox}>
            <MaterialDesignIcons
              name="information-outline"
              size={16}
              color={colors.tanDark}
            />
            <Text style={s.bannerText}>{registration.message}</Text>
          </View>
        ) : null}

        {syncStatus ? <Text style={s.helperText}>{syncStatus}</Text> : null}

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
              <MaterialDesignIcons name="refresh" size={17} color={colors.white} />
            )}
            <Text style={s.primaryBtnText}>
              {registering ? "Registering..." : "Refresh Push Token"}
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
                size={15}
                color={colors.inkSoft}
              />
              <Text style={s.secondaryBtnText}>Copy Token</Text>
            </Pressable>
          ) : null}
        </View>
      </View>
    </View>
  );
}
