import MaterialDesignIcons from "@react-native-vector-icons/material-design-icons";
import * as Clipboard from "expo-clipboard";
import { Pressable, Text, View } from "react-native";
import {
  buildPushTestExamples,
  type NotificationEventLog,
} from "../../lib/notificationService";
import { notificationStyles as s } from "../../theme/styles/routes/notifications.styles";
import { colors } from "../../theme/tokens";
import { notify } from "../../utils/notify";

interface RemotePushGuideCardProps {
  token: string | null;
  eventLogs: NotificationEventLog[];
}

export function RemotePushGuideCard({
  token,
  eventLogs,
}: RemotePushGuideCardProps) {
  const examples = buildPushTestExamples(token);

  const handleCopyPayload = async (payloadJson: string) => {
    await Clipboard.setStringAsync(payloadJson);
    notify("Payload JSON siap uji berhasil disalin.");
  };

  return (
    <View style={s.card}>
      <View style={s.cardTitleRow}>
        <MaterialDesignIcons name="cloud-upload-outline" size={22} color={colors.tanDark} />
        <Text style={s.cardTitle}>Remote Push & Perutean Siklus Hidup</Text>
      </View>

      <Text style={s.helperText}>
        Salin payload JSON di bawah ke{" "}
        <Text style={s.metaStrong}>Expo Push Tool (https://expo.dev/notifications)</Text>{" "}
        atau kirim via HTTP POST ke{" "}
        <Text style={s.metaStrong}>https://exp.host/--/api/v2/push/send</Text>.
      </Text>

      {examples.map((ex) => {
        const formatted = JSON.stringify(ex.payload, null, 2);
        return (
          <View key={ex.label} style={s.queueItem}>
            <View style={s.queueHeader}>
              <Text style={s.queueTitle}>{ex.label}</Text>
              <Pressable
                style={s.secondaryBtn}
                onPress={() => void handleCopyPayload(formatted)}
              >
                <MaterialDesignIcons
                  name="content-copy"
                  size={14}
                  color={colors.inkSoft}
                />
                <Text style={s.secondaryBtnText}>Salin JSON</Text>
              </Pressable>
            </View>
            <Text style={s.metaText}>{ex.description}</Text>
            <View style={s.codeBlock}>
              <Text selectable style={s.codeText}>
                {formatted}
              </Text>
            </View>
          </View>
        );
      })}

      <View style={s.sectionDivider} />

      <Text style={s.subHeading}>Log Listener Aktif (`_layout.tsx`)</Text>
      {eventLogs.length === 0 ? (
        <Text style={s.helperText}>
          Belum ada event notifikasi masuk sesi ini (foreground, background tap, atau
          cold-start).
        </Text>
      ) : (
        eventLogs.map((log) => (
          <View key={log.id} style={s.queueItem}>
            <Text style={s.queueTitle}>
              [{log.lifecycle}] {log.title} → {log.targetRoute}
            </Text>
            <Text style={s.metaText}>{log.body}</Text>
            <Text style={s.queueId}>
              {log.receivedAt} · data: {JSON.stringify(log.data)}
            </Text>
          </View>
        ))
      )}

      <View style={s.noticeBox}>
        <Text style={s.noticeText}>
          <Text style={s.metaStrong}>Catatan Demo (Expo Go SDK 58 & FCM HTTP v1):{"\n"}</Text>
          • Jalankan aplikasi via Expo Go dengan `npx expo start --go` untuk menguji
          UI & notifikasi lokal/terjadwal.{"\n"}
          • Sejak Expo SDK 53+, remote push Android tidak didukung di Expo Go; untuk
          remote push Android pakai Development Build (`npx expo run:android` / EAS
          `--profile development`) dan unggah Service Account Key Firebase Cloud
          Messaging (FCM HTTP v1) lewat `npx eas-cli@latest credentials`.
        </Text>
      </View>
    </View>
  );
}
