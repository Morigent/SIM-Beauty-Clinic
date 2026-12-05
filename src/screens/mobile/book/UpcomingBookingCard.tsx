import MaterialDesignIcons from "@react-native-vector-icons/material-design-icons";
import { Pressable, Text, View } from "react-native";
import { upcomingBookingCardStyles as s } from "../../../theme/styles/mobile/bookUpcomingCard.styles";
import { colors } from "../../../theme/tokens";
import type { Appointment, Doctor, Treatment } from "../../../utils/api/types";
import { formatStartsAt } from "./bookingHelpers";

interface UpcomingBookingCardProps {
  appointment: Appointment;
  doctor: Doctor;
  treatment: Treatment;
  exportingPdf: boolean;
  onSharePdf: () => void;
  onCancel: () => void;
}

export function UpcomingBookingCard({
  appointment,
  doctor,
  treatment,
  exportingPdf,
  onSharePdf,
  onCancel,
}: UpcomingBookingCardProps) {
  return (
    <View style={s.card}>
      <View style={s.headerRow}>
        <Text style={s.title}>Your appointment</Text>
        <View style={s.statusPill}>
          <Text style={s.statusText}>{appointment.status.replace("_", " ")}</Text>
        </View>
      </View>

      <Text style={s.body}>
        {doctor.name} — {treatment.name}
      </Text>
      <Text style={s.meta}>{formatStartsAt(appointment.startsAt)}</Text>

      <View style={s.actions}>
        <Pressable
          accessibilityRole="button"
          style={s.pdfBtn}
          disabled={exportingPdf}
          onPress={onSharePdf}
        >
          <MaterialDesignIcons
            name="file-pdf-box"
            size={16}
            color={colors.inkSoft}
          />
          <Text style={s.pdfText}>
            {exportingPdf ? "Preparing PDF…" : "Share PDF"}
          </Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          style={s.cancelBtn}
          onPress={onCancel}
        >
          <Text style={s.cancelText}>Cancel</Text>
        </Pressable>
      </View>
    </View>
  );
}
