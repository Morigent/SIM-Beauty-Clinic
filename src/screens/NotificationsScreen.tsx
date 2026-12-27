import type * as Notifications from "expo-notifications";
import { useCallback, useEffect, useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  cancelNotificationById,
  clearAllNotificationsAsync,
  getNotificationEventLogs,
  getScheduledNotificationsAsync,
  registerForPushNotificationsAsync,
  scheduleDailySkincareReminder,
  scheduleTimedReminder,
  subscribeNotificationLogs,
  triggerInstantNotification,
  type NotificationEventLog,
  type PushRegistrationResult,
} from "../lib/notificationService";
import { notificationStyles as s } from "../theme/styles/routes/notifications.styles";
import { spacing } from "../theme/tokens";
import { syncPushTokenToSupabase } from "../utils/api/notificationApi";
import { notify } from "../utils/notify";
import { LocalSchedulerCard } from "./notifications/LocalSchedulerCard";
import { PushTokenCard } from "./notifications/PushTokenCard";
import { RemotePushGuideCard } from "./notifications/RemotePushGuideCard";

export default function NotificationsScreen() {
  const insets = useSafeAreaInsets();
  const [registration, setRegistration] =
    useState<PushRegistrationResult | null>(null);
  const [registering, setRegistering] = useState(true);
  const [syncStatus, setSyncStatus] = useState<string | null>(null);
  const [scheduledList, setScheduledList] = useState<
    Notifications.NotificationRequest[]
  >([]);
  const [lastScheduledId, setLastScheduledId] = useState<string | null>(null);
  const [eventLogs, setEventLogs] = useState<NotificationEventLog[]>(() =>
    getNotificationEventLogs(),
  );

  const refreshQueue = useCallback(async () => {
    const items = await getScheduledNotificationsAsync();
    setScheduledList(items);
  }, []);

  const performRegistration = useCallback(async () => {
    const result = await registerForPushNotificationsAsync();
    let nextSyncStatus: string | null = null;
    if (result.ok && result.token) {
      const sync = await syncPushTokenToSupabase(result.token);
      nextSyncStatus = sync.message;
    }
    return { result, nextSyncStatus };
  }, []);

  const handleRegisterPush = async () => {
    setRegistering(true);
    setSyncStatus(null);
    const { result, nextSyncStatus } = await performRegistration();
    setRegistration(result);
    setSyncStatus(nextSyncStatus);
    setRegistering(false);
  };

  useEffect(() => {
    let cancelled = false;

    getScheduledNotificationsAsync()
      .then((items) => {
        if (!cancelled) setScheduledList(items);
      })
      .catch(() => {});

    performRegistration()
      .then(({ result, nextSyncStatus }) => {
        if (cancelled) return;
        setRegistration(result);
        setSyncStatus(nextSyncStatus);
      })
      .finally(() => {
        if (!cancelled) setRegistering(false);
      });

    const unsubscribe = subscribeNotificationLogs(() => {
      setEventLogs(getNotificationEventLogs());
    });

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [performRegistration]);

  const handleTriggerInstant = async (targetScreen: string) => {
    try {
      const id = await triggerInstantNotification({
        title: "LuxeDerm Appointment Reminder ✨",
        body: `Tap this alert to open ${targetScreen} directly.`,
        data: {
          screen: targetScreen,
          id: targetScreen === "/doctors" ? "ava" : "hydrafacial",
          category: "booking",
        },
      });
      setLastScheduledId(id);
      await refreshQueue();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Unable to trigger alert.");
    }
  };

  const handleScheduleDaily = async (hour: number, minute: number) => {
    try {
      const id = await scheduleDailySkincareReminder({ hour, minute });
      setLastScheduledId(id);
      await refreshQueue();
      notify(
        `Daily reminder scheduled for ${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}.`,
      );
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to schedule daily alert.");
    }
  };

  const handleScheduleInterval = async (seconds: number, repeats: boolean) => {
    try {
      const id = await scheduleTimedReminder({ seconds, repeats });
      setLastScheduledId(id);
      await refreshQueue();
      notify(
        `Reminder scheduled for ${seconds}s${repeats ? " (repeating)" : ""}.`,
      );
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to schedule timer.");
    }
  };

  const handleCancelById = async (notificationId: string) => {
    await cancelNotificationById(notificationId);
    if (lastScheduledId === notificationId) {
      setLastScheduledId(null);
    }
    await refreshQueue();
    notify(`Cancelled scheduled reminder ${notificationId}.`);
  };

  const handleClearAll = async () => {
    await clearAllNotificationsAsync();
    setLastScheduledId(null);
    await refreshQueue();
    notify("All scheduled notifications cleared.");
  };

  return (
    <ScrollView
      style={s.screen}
      contentContainerStyle={[
        s.content,
        { paddingBottom: spacing.section + insets.bottom },
      ]}
    >
      <View style={s.heroHeader}>
        <Text style={s.eyebrow}>Care & Reminders</Text>
        <Text style={s.pageTitle}>Notifications</Text>
        <Text style={s.pageSubtitle}>
          Manage treatment reminders, skincare alerts, and push notifications for
          your device.
        </Text>
      </View>

      <LocalSchedulerCard
        scheduledList={scheduledList}
        lastScheduledId={lastScheduledId}
        onTriggerInstant={handleTriggerInstant}
        onScheduleDaily={handleScheduleDaily}
        onScheduleInterval={handleScheduleInterval}
        onCancelById={handleCancelById}
        onClearAll={handleClearAll}
        onRefreshQueue={refreshQueue}
      />

      <PushTokenCard
        registration={registration}
        registering={registering}
        syncStatus={syncStatus}
        onRegister={handleRegisterPush}
      />

      <RemotePushGuideCard
        token={registration?.token ?? null}
        eventLogs={eventLogs}
      />
    </ScrollView>
  );
}
