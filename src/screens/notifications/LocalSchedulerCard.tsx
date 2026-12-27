import MaterialDesignIcons from "@react-native-vector-icons/material-design-icons";
import type * as Notifications from "expo-notifications";
import { useState } from "react";
import { Platform, Pressable, Text, TextInput, View } from "react-native";
import { notificationStyles as s } from "../../theme/styles/routes/notifications.styles";
import { colors } from "../../theme/tokens";

interface LocalSchedulerCardProps {
  scheduledList: Notifications.NotificationRequest[];
  lastScheduledId: string | null;
  onTriggerInstant: (targetScreen: string) => Promise<void>;
  onScheduleDaily: (hour: number, minute: number) => Promise<void>;
  onScheduleInterval: (seconds: number, repeats: boolean) => Promise<void>;
  onCancelById: (notificationId: string) => Promise<void>;
  onClearAll: () => Promise<void>;
  onRefreshQueue: () => Promise<void>;
}

const TARGET_PRESETS = [
  { label: "Book Treatment", screen: "/user" },
  { label: "Specialists", screen: "/doctors" },
  { label: "Home", screen: "/" },
];

function getDefaultReminderHourMinute(): { hour: string; minute: string } {
  const next = new Date(Date.now() + 2 * 60_000);
  return {
    hour: String(next.getHours()),
    minute: String(next.getMinutes()),
  };
}

export function LocalSchedulerCard({
  scheduledList,
  lastScheduledId,
  onTriggerInstant,
  onScheduleDaily,
  onScheduleInterval,
  onCancelById,
  onClearAll,
  onRefreshQueue,
}: LocalSchedulerCardProps) {
  const [targetScreen, setTargetScreen] = useState("/user");
  const [hourText, setHourText] = useState(
    () => getDefaultReminderHourMinute().hour,
  );
  const [minuteText, setMinuteText] = useState(
    () => getDefaultReminderHourMinute().minute,
  );
  const [secondsText, setSecondsText] = useState("5");
  const [repeatInterval, setRepeatInterval] = useState(false);

  const handleDailySubmit = () => {
    const hour = Number.parseInt(hourText, 10);
    const minute = Number.parseInt(minuteText, 10);
    void onScheduleDaily(
      Number.isFinite(hour) ? hour : 9,
      Number.isFinite(minute) ? minute : 0,
    );
  };

  const handleIntervalSubmit = () => {
    const secs = Number.parseInt(secondsText, 10);
    void onScheduleInterval(
      Number.isFinite(secs) && secs > 0 ? secs : 5,
      repeatInterval,
    );
  };

  return (
    <View style={s.sectionWrap}>
      <View style={s.sectionHeaderRow}>
        <View>
          <Text style={s.eyebrow}>Clinic & Skincare</Text>
          <Text style={s.sectionTitle}>Scheduled Reminders</Text>
        </View>
        <View style={[s.badge, s.badgeNeutral]}>
          <Text style={s.badgeText}>{scheduledList.length} Active</Text>
        </View>
      </View>

      <View style={s.card}>
        <Text style={s.helperText}>
          Tap a destination screen below to preview an instant clinic alert or
          schedule a recurring skincare routine reminder.
        </Text>

        <View style={s.chipRow}>
          {TARGET_PRESETS.map((preset) => {
            const active = targetScreen === preset.screen;
            return (
              <Pressable
                key={preset.screen}
                style={[s.chip, active && s.chipActive]}
                onPress={() => setTargetScreen(preset.screen)}
              >
                <Text style={[s.chipText, active && s.chipTextActive]}>
                  {preset.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={s.buttonRow}>
          <Pressable
            accessibilityRole="button"
            style={({ pressed }) => [s.primaryBtn, pressed && s.primaryBtnPressed]}
            onPress={() => void onTriggerInstant(targetScreen)}
          >
            <MaterialDesignIcons name="bell-ring-outline" size={17} color={colors.white} />
            <Text style={s.primaryBtnText}>Send Instant Notification</Text>
          </Pressable>
        </View>

        <View style={s.divider} />

        <Text style={s.subHeading}>Daily Skincare Reminder</Text>
        <View style={s.inputRow}>
          <View style={s.inputGroup}>
            <Text style={s.inputLabel}>Hour (0–23)</Text>
            <TextInput
              style={s.input}
              keyboardType="number-pad"
              value={hourText}
              onChangeText={setHourText}
              maxLength={2}
            />
          </View>
          <View style={s.inputGroup}>
            <Text style={s.inputLabel}>Minute (0–59)</Text>
            <TextInput
              style={s.input}
              keyboardType="number-pad"
              value={minuteText}
              onChangeText={setMinuteText}
              maxLength={2}
            />
          </View>
        </View>
        <View style={s.buttonRow}>
          <Pressable
            accessibilityRole="button"
            style={s.secondaryBtn}
            onPress={handleDailySubmit}
          >
            <MaterialDesignIcons
              name="calendar-clock"
              size={15}
              color={colors.inkSoft}
            />
            <Text style={s.secondaryBtnText}>Schedule Daily Alert</Text>
          </Pressable>
        </View>

        <View style={s.divider} />

        <Text style={s.subHeading}>Quick Timer Reminder</Text>
        <View style={s.inputRow}>
          <View style={s.inputGroup}>
            <Text style={s.inputLabel}>
              Delay Seconds ({repeatInterval && Platform.OS === "ios" ? "min 60s iOS" : "min 1s"})
            </Text>
            <TextInput
              style={s.input}
              keyboardType="number-pad"
              value={secondsText}
              onChangeText={setSecondsText}
              maxLength={4}
            />
          </View>
          <View style={s.inputGroup}>
            <Text style={s.inputLabel}>Frequency</Text>
            <Pressable
              style={[s.chip, repeatInterval && s.chipActive]}
              onPress={() => {
                const next = !repeatInterval;
                setRepeatInterval(next);
                if (next && Platform.OS === "ios" && Number(secondsText) < 60) {
                  setSecondsText("60");
                }
              }}
            >
              <Text style={[s.chipText, repeatInterval && s.chipTextActive]}>
                {repeatInterval ? "Repeating" : "One-time"}
              </Text>
            </Pressable>
          </View>
        </View>
        <View style={s.buttonRow}>
          <Pressable
            accessibilityRole="button"
            style={s.secondaryBtn}
            onPress={handleIntervalSubmit}
          >
            <MaterialDesignIcons
              name="timer-outline"
              size={15}
              color={colors.inkSoft}
            />
            <Text style={s.secondaryBtnText}>Schedule Timer</Text>
          </Pressable>
        </View>

        {lastScheduledId ? (
          <Text style={s.queueMeta}>Last scheduled ID: {lastScheduledId}</Text>
        ) : null}

        <View style={s.divider} />

        <View style={s.cardTopRow}>
          <Text style={s.subHeading}>Upcoming Queue</Text>
          <Pressable onPress={() => void onRefreshQueue()}>
            <Text style={s.linkText}>Refresh</Text>
          </Pressable>
        </View>

        {scheduledList.length === 0 ? (
          <Text style={s.helperText}>No upcoming reminders in the queue.</Text>
        ) : (
          scheduledList.map((req) => (
            <View key={req.identifier} style={s.queueItem}>
              <View style={s.queueHeader}>
                <Text style={s.queueTitle}>
                  {req.content.title ?? "LuxeDerm Reminder"}
                </Text>
                <Pressable
                  accessibilityRole="button"
                  style={s.cancelPillBtn}
                  onPress={() => void onCancelById(req.identifier)}
                >
                  <Text style={s.cancelPillText}>Cancel</Text>
                </Pressable>
              </View>
              <Text style={s.queueMeta}>ID: {req.identifier}</Text>
            </View>
          ))
        )}

        {scheduledList.length > 0 ? (
          <View style={s.buttonRow}>
            <Pressable
              accessibilityRole="button"
              style={s.cancelPillBtn}
              onPress={() => void onClearAll()}
            >
              <MaterialDesignIcons
                name="delete-sweep-outline"
                size={15}
                color="#9B3543"
              />
              <Text style={s.cancelPillText}>Clear All & Dismiss</Text>
            </Pressable>
          </View>
        ) : null}
      </View>
    </View>
  );
}
