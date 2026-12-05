import MaterialDesignIcons from "@react-native-vector-icons/material-design-icons";
import { ActivityIndicator, Pressable, ScrollView, Text, View } from "react-native";
import { schedulePickerStyles as s } from "../../../theme/styles/mobile/bookSchedule.styles";
import { colors } from "../../../theme/tokens";
import {
  groupSlotsByPeriod,
  isSlotPast,
  type DayOption,
} from "./bookingHelpers";

interface SchedulePickerProps {
  days: DayOption[];
  dayIndex: number;
  selectedSlot: string | null;
  scheduleSlots: string[];
  bookedSlots: string[];
  slotsLoading: boolean;
  nowMs: number;
  warning: string | null;
  onLayoutY: (y: number) => void;
  onSelectDay: (index: number) => void;
  onSelectSlot: (time: string) => void;
}

export function SchedulePicker({
  days,
  dayIndex,
  selectedSlot,
  scheduleSlots,
  bookedSlots,
  slotsLoading,
  nowMs,
  warning,
  onLayoutY,
  onSelectDay,
  onSelectSlot,
}: SchedulePickerProps) {
  const selectedDay = days[dayIndex] ?? days[0];
  const groups = groupSlotsByPeriod(scheduleSlots);

  return (
    <View style={s.section} onLayout={(e) => onLayoutY(e.nativeEvent.layout.y)}>
      {warning ? (
        <View style={s.warning}>
          <MaterialDesignIcons
            name="alert-circle-outline"
            size={18}
            color={colors.tanDark}
          />
          <Text style={s.warningText}>{warning}</Text>
        </View>
      ) : null}

      <View style={s.headerRow}>
        <Text style={s.label}>Choose date & session</Text>
        <Text style={s.monthTag}>{selectedDay.month}</Text>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={s.dayStrip}
      >
        {days.map((d, i) => {
          const active = i === dayIndex;
          return (
            <Pressable
              key={`${d.day}-${d.date}-${d.month}`}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              style={[s.dayCard, active && s.dayCardActive]}
              onPress={() => onSelectDay(i)}
            >
              <Text style={[s.daySub, active && s.daySubActive]}>
                {d.isToday ? "Today" : d.month}
              </Text>
              <Text style={[s.dayDate, active && s.dayDateActive]}>
                {d.date}
              </Text>
              <Text style={[s.dayName, active && s.dayNameActive]}>{d.day}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {slotsLoading ? (
        <ActivityIndicator color={colors.tanDark} />
      ) : groups.length === 0 ? (
        <Text style={s.emptyText}>No practice hours scheduled for this date.</Text>
      ) : (
        groups.map((group) => (
          <View key={group.key} style={s.groupWrap}>
            <Text style={s.groupTitle}>{group.label}</Text>
            <View style={s.slotGrid}>
              {group.slots.map((time) => {
                const booked = bookedSlots.includes(time);
                const past = isSlotPast(time, dayIndex, nowMs);
                const unavailable = booked || past;
                const active = time === selectedSlot && !unavailable;
                return (
                  <Pressable
                    key={time}
                    disabled={unavailable}
                    style={[
                      s.slotPill,
                      active && s.slotPillActive,
                      unavailable && s.slotPillDisabled,
                    ]}
                    onPress={() => onSelectSlot(time)}
                  >
                    <Text style={[s.slotText, active && s.slotTextActive]}>
                      {time}
                    </Text>
                    {booked ? <Text style={s.slotBookedTag}>Booked</Text> : null}
                  </Pressable>
                );
              })}
            </View>
          </View>
        ))
      )}
    </View>
  );
}
