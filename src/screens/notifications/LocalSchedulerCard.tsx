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
  { label: "Book (/user)", screen: "/user" },
  { label: "Dokter (/doctor)", screen: "/doctor" },
  { label: "Home (/)", screen: "/" },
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
    <View style={s.card}>
      <View style={s.cardHeaderRow}>
        <View style={s.cardTitleRow}>
          <MaterialDesignIcons
            name="bell-ring-outline"
            size={22}
            color={colors.tanDark}
          />
          <Text style={s.cardTitle}>Notifikasi Lokal & Terjadwal</Text>
        </View>
        <View style={[s.badge, s.badgeNeutral]}>
          <Text style={s.badgeText}>{scheduledList.length} Antrean</Text>
        </View>
      </View>

      <Text style={s.helperText}>
        Pilih tujuan perutean (`data.screen`) lalu uji notifikasi lokal instan
        maupun jadwal harian/interval.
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
          <MaterialDesignIcons name="send" size={16} color={colors.white} />
          <Text style={s.primaryBtnText}>Kirim Instan (trigger: null)</Text>
        </Pressable>
      </View>

      <View style={s.sectionDivider} />

      <Text style={s.subHeading}>Jadwal Harian (SchedulableTriggerInputTypes.DAILY)</Text>
      <View style={s.inputRow}>
        <View style={s.inputGroup}>
          <Text style={s.inputLabel}>Jam (0–23)</Text>
          <TextInput
            style={s.input}
            keyboardType="number-pad"
            value={hourText}
            onChangeText={setHourText}
            maxLength={2}
          />
        </View>
        <View style={s.inputGroup}>
          <Text style={s.inputLabel}>Menit (0–59)</Text>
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
            size={16}
            color={colors.inkSoft}
          />
          <Text style={s.secondaryBtnText}>Jadwalkan Pengingat Harian</Text>
        </Pressable>
      </View>

      <View style={s.sectionDivider} />

      <Text style={s.subHeading}>
        Jadwal Interval (TIME_INTERVAL{repeatInterval ? ", repeats: true" : ""})
      </Text>
      <View style={s.inputRow}>
        <View style={s.inputGroup}>
          <Text style={s.inputLabel}>
            Detik ({repeatInterval && Platform.OS === "ios" ? "min 60s iOS" : "min 1s"})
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
          <Text style={s.inputLabel}>Mode Ulang</Text>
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
              {repeatInterval ? "Berulang (repeats: true)" : "Sekali Saja"}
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
            size={16}
            color={colors.inkSoft}
          />
          <Text style={s.secondaryBtnText}>Jadwalkan Timer</Text>
        </Pressable>
      </View>

      {lastScheduledId ? (
        <Text style={s.metaText}>
          ID Terakhir Dijadwalkan: <Text style={s.metaStrong}>{lastScheduledId}</Text>
        </Text>
      ) : null}

      <View style={s.sectionDivider} />

      <View style={s.cardHeaderRow}>
        <Text style={s.subHeading}>Antrean Notifikasi Terjadwal</Text>
        <Pressable onPress={() => void onRefreshQueue()}>
          <Text style={[s.chipText, { color: colors.tanDark }]}>Muat Ulang</Text>
        </Pressable>
      </View>

      {scheduledList.length === 0 ? (
        <Text style={s.helperText}>
          Belum ada notifikasi terjadwal di antrean perangkat ini.
        </Text>
      ) : (
        scheduledList.map((req) => (
          <View key={req.identifier} style={s.queueItem}>
            <View style={s.queueHeader}>
              <Text style={s.queueTitle}>
                {req.content.title ?? "LuxeDerm Notification"}
              </Text>
              <Pressable
                accessibilityRole="button"
                style={s.dangerBtn}
                onPress={() => void onCancelById(req.identifier)}
              >
                <Text style={s.dangerBtnText}>Batalkan ID</Text>
              </Pressable>
            </View>
            <Text style={s.queueId}>notificationId: {req.identifier}</Text>
          </View>
        ))
      )}

      <View style={s.buttonRow}>
        <Pressable
          accessibilityRole="button"
          style={s.dangerBtn}
          onPress={() => void onClearAll()}
        >
          <MaterialDesignIcons name="delete-sweep" size={16} color="#8E3B2E" />
          <Text style={s.dangerBtnText}>Hapus Semua Jadwal & Tray</Text>
        </Pressable>
      </View>
    </View>
  );
}
