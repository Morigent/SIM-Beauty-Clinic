import MaterialDesignIcons from "@react-native-vector-icons/material-design-icons";
import { Pressable, Text, View } from "react-native";
import { bookMobileStyles as s } from "../../../theme/styles/mobile/bookMobile.styles";
import { colors } from "../../../theme/tokens";
import type { Doctor, Treatment } from "../../../utils/api/types";
import type { DayOption } from "./bookingHelpers";
import type { BookingMode } from "./useBookingFlow";

export function BookingProgressStrip({
  mode,
  doctor,
  treatment,
  canBookSelected,
  slot,
}: {
  mode: BookingMode;
  doctor: Doctor | undefined;
  treatment: Treatment | undefined;
  canBookSelected: boolean;
  slot: string | null;
}) {
  const firstDone = mode === "doctor" ? Boolean(doctor) : Boolean(treatment);
  const thirdDone = Boolean(slot && canBookSelected);
  const steps =
    mode === "doctor"
      ? [
          { num: "1", label: "Doctor", done: firstDone, active: !firstDone },
          {
            num: "2",
            label: "Treatment",
            done: canBookSelected,
            active: firstDone && !canBookSelected,
          },
          {
            num: "3",
            label: "Schedule",
            done: thirdDone,
            active: canBookSelected && !thirdDone,
          },
        ]
      : [
          { num: "1", label: "Treatment", done: firstDone, active: !firstDone },
          {
            num: "2",
            label: "Doctor",
            done: canBookSelected,
            active: firstDone && !canBookSelected,
          },
          {
            num: "3",
            label: "Schedule",
            done: thirdDone,
            active: canBookSelected && !thirdDone,
          },
        ];

  return (
    <View style={s.progressRow}>
      {steps.map((step) => (
        <View
          key={step.label}
          style={[
            s.progressChip,
            step.done && s.progressChipDone,
            step.active && s.progressChipActive,
          ]}
        >
          {step.done ? (
            <MaterialDesignIcons name="check" size={12} color={colors.tanDark} />
          ) : (
            <Text style={[s.progressNum, step.active && s.progressNumActive]}>
              {step.num}.
            </Text>
          )}
          <Text
            style={[
              s.progressLabel,
              (step.active || step.done) && s.progressLabelActive,
            ]}
          >
            {step.label}
          </Text>
        </View>
      ))}
    </View>
  );
}

export function StickyBookingFooter({
  doctor,
  treatment,
  canBookSelected,
  selectedDay,
  slot,
  onPressConfirm,
}: {
  doctor: Doctor | undefined;
  treatment: Treatment | undefined;
  canBookSelected: boolean;
  selectedDay: DayOption;
  slot: string | null;
  onPressConfirm: () => void;
}) {
  return (
    <View style={s.stickyFooterWrap}>
      <View style={s.stickyFooterInner}>
        <View style={s.stickySummary}>
          <Text style={s.stickyEyebrow} numberOfLines={1}>
            {doctor && treatment
              ? `${treatment.name} · ${doctor.name}`
              : doctor
                ? `${doctor.name} selected`
                : treatment
                  ? `${treatment.name} selected`
                  : "Start by selecting Step 01"}
          </Text>
          <Text style={s.stickyTitle}>
            {treatment ? treatment.price : "No service chosen"}
          </Text>
          {canBookSelected ? (
            <Text style={s.stickyMeta} numberOfLines={1}>
              {slot
                ? `${selectedDay.day}, ${selectedDay.date} ${selectedDay.month} · ${slot}`
                : "Choose a time slot above"}
            </Text>
          ) : null}
        </View>
        <Pressable
          accessibilityRole="button"
          style={[s.confirmBtn, !canBookSelected && s.confirmBtnDisabled]}
          disabled={!canBookSelected}
          onPress={onPressConfirm}
        >
          <Text style={s.confirmText}>
            {slot ? "Confirm" : canBookSelected ? "Pick slot" : "Confirm"}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
