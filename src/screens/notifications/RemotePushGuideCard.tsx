import MaterialDesignIcons from "@react-native-vector-icons/material-design-icons";
import * as Clipboard from "expo-clipboard";
import { useState } from "react";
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
  const [expanded, setExpanded] = useState(false);
  const examples = buildPushTestExamples(token);

  const handleCopyPayload = async (payloadJson: string) => {
    await Clipboard.setStringAsync(payloadJson);
    notify("Remote push JSON payload copied.");
  };

  return (
    <View style={s.sectionWrap}>
      <View style={s.sectionHeaderRow}>
        <View>
          <Text style={s.eyebrow}>Diagnostics</Text>
          <Text style={s.sectionTitle}>Remote Push Tools</Text>
        </View>
        <Pressable
          style={s.secondaryBtn}
          onPress={() => setExpanded((prev) => !prev)}
        >
          <MaterialDesignIcons
            name={expanded ? "chevron-up" : "chevron-down"}
            size={16}
            color={colors.inkSoft}
          />
          <Text style={s.secondaryBtnText}>
            {expanded ? "Hide" : "Show Payloads"}
          </Text>
        </Pressable>
      </View>

      {expanded ? (
        <View style={s.card}>
          <Text style={s.helperText}>
            Test remote delivery via Expo Push Tool (expo.dev/notifications) or
            HTTP POST to exp.host/--/api/v2/push/send.
          </Text>

          {examples.map((ex) => {
            const formatted = JSON.stringify(ex.payload, null, 2);
            return (
              <View key={ex.label} style={s.queueItem}>
                <View style={s.queueHeader}>
                  <Text style={s.queueTitle}>{ex.label}</Text>
                  <Pressable
                    style={s.cancelPillBtn}
                    onPress={() => void handleCopyPayload(formatted)}
                  >
                    <MaterialDesignIcons
                      name="content-copy"
                      size={13}
                      color={colors.inkSoft}
                    />
                    <Text style={s.linkText}>Copy JSON</Text>
                  </Pressable>
                </View>
                <Text style={s.metaLabel}>{ex.description}</Text>
                <View style={s.payloadBox}>
                  <Text selectable style={s.payloadText}>
                    {formatted}
                  </Text>
                </View>
              </View>
            );
          })}

          <View style={s.divider} />

          <Text style={s.subHeading}>Lifecycle Event Log</Text>
          {eventLogs.length === 0 ? (
            <Text style={s.helperText}>
              No notification events recorded in this session yet.
            </Text>
          ) : (
            eventLogs.map((log) => (
              <View key={log.id} style={s.queueItem}>
                <Text style={s.queueTitle}>
                  [{log.lifecycle}] {log.title} → {log.targetRoute}
                </Text>
                <Text style={s.metaLabel}>{log.body}</Text>
                <Text style={s.queueMeta}>
                  {log.receivedAt} · {JSON.stringify(log.data)}
                </Text>
              </View>
            ))
          )}

          <View style={s.bannerBox}>
            <MaterialDesignIcons
              name="firebase"
              size={16}
              color={colors.tanDark}
            />
            <Text style={s.bannerText}>
              Android remote push (SDK 53+) uses a Development/Preview build with
              Firebase FCM v1 credentials configured in EAS. Local & scheduled
              reminders also work in Expo Go (npx expo start --go).
            </Text>
          </View>
        </View>
      ) : null}
    </View>
  );
}
