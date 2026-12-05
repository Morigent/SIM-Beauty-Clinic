import { Modal, Pressable, Text, View } from "react-native";
import { confirmBookingModalStyles as s } from "../../../theme/styles/mobile/bookConfirmModal.styles";
import type { Clinic, Doctor, Treatment } from "../../../utils/api/types";
import type { DayOption } from "./bookingHelpers";

interface ConfirmBookingModalProps {
  visible: boolean;
  clinic: Clinic | null;
  doctor: Doctor | undefined;
  treatment: Treatment | undefined;
  selectedDay: DayOption;
  slot: string | null;
  submitting: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export function ConfirmBookingModal({
  visible,
  clinic,
  doctor,
  treatment,
  selectedDay,
  slot,
  submitting,
  onClose,
  onConfirm,
}: ConfirmBookingModalProps) {
  return (
    <Modal
      visible={visible && Boolean(doctor && treatment)}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={s.overlay}>
        <View style={s.card}>
          <Text style={s.title}>Confirm your appointment</Text>
          {clinic ? (
            <View style={s.row}>
              <Text style={s.label}>Clinic</Text>
              <Text style={s.value}>{clinic.name}</Text>
            </View>
          ) : null}
          <View style={s.row}>
            <Text style={s.label}>Doctor</Text>
            <Text style={s.value}>{doctor?.name ?? ""}</Text>
          </View>
          <View style={s.row}>
            <Text style={s.label}>Treatment</Text>
            <Text style={s.value}>
              {treatment ? `${treatment.name} (${treatment.price})` : ""}
            </Text>
          </View>
          <View style={s.row}>
            <Text style={s.label}>Date</Text>
            <Text style={s.value}>
              {selectedDay.day}, {selectedDay.date} {selectedDay.month}
            </Text>
          </View>
          <View style={s.row}>
            <Text style={s.label}>Time</Text>
            <Text style={s.value}>{slot}</Text>
          </View>
          <Text style={s.hint}>Are you sure about these details?</Text>
          <View style={s.actions}>
            <Pressable style={s.cancelBtn} onPress={onClose}>
              <Text style={s.cancelText}>Cancel</Text>
            </Pressable>
            <Pressable
              style={s.acceptBtn}
              disabled={submitting}
              onPress={onConfirm}
            >
              <Text style={s.acceptText}>
                {submitting ? "Booking…" : "Confirm"}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}
