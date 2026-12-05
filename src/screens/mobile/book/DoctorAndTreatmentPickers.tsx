import MaterialDesignIcons from "@react-native-vector-icons/material-design-icons";
import { Image } from "expo-image";
import { Pressable, Text, View } from "react-native";
import { pickersStyles as s } from "../../../theme/styles/mobile/bookPickers.styles";
import { colors } from "../../../theme/tokens";
import type { Doctor, Treatment } from "../../../utils/api/types";
import type { BookingMode } from "./useBookingFlow";

export function BookingModeSwitcher({
  mode,
  onChange,
}: {
  mode: BookingMode;
  onChange: (next: BookingMode) => void;
}) {
  return (
    <View style={s.segmentedWrap}>
      {(["doctor", "treatment"] as BookingMode[]).map((item) => {
        const active = item === mode;
        return (
          <Pressable
            key={item}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            style={[s.segment, active && s.segmentActive]}
            onPress={() => onChange(item)}
          >
            <Text style={[s.segmentText, active && s.segmentTextActive]}>
              {item === "doctor" ? "By Doctor" : "By Treatment"}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function DoctorPicker({
  doctors,
  selectedId,
  onSelect,
}: {
  doctors: Doctor[];
  selectedId: string;
  onSelect: (id: string) => void;
}) {
  return (
    <View style={s.list}>
      {doctors.map((d) => {
        const active = d.id === selectedId;
        const count = d.treatmentIds.length;
        return (
          <Pressable
            key={d.id}
            accessibilityRole="radio"
            accessibilityState={{ selected: active }}
            style={[s.doctorRow, active && s.cardActive]}
            onPress={() => onSelect(d.id)}
          >
            <Image style={s.doctorAvatar} source={d.image} contentFit="cover" />
            <View style={s.doctorCopy}>
              <Text style={s.doctorName}>{d.name}</Text>
              <Text style={s.doctorSpecialty}>{d.specialty}</Text>
              <Text style={s.doctorCount}>
                {count} {count === 1 ? "service" : "services"} available
              </Text>
            </View>
            <View style={[s.radio, active && s.radioActive]}>
              {active ? (
                <MaterialDesignIcons
                  name="check"
                  size={13}
                  color={colors.white}
                />
              ) : null}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

export function TreatmentPicker({
  treatments,
  selectedId,
  onSelect,
}: {
  treatments: Treatment[];
  selectedId: string;
  onSelect: (id: string) => void;
}) {
  return (
    <View style={s.list}>
      {treatments.map((t) => {
        const active = t.id === selectedId;
        return (
          <Pressable
            key={t.id}
            accessibilityRole="radio"
            accessibilityState={{ selected: active }}
            style={[s.treatmentCard, active && s.cardActive]}
            onPress={() => onSelect(t.id)}
          >
            <View style={s.treatmentIconBox}>
              <MaterialDesignIcons
                name={t.icon}
                size={19}
                color={colors.tanDark}
              />
            </View>
            <View style={s.treatmentCopy}>
              <Text style={s.treatmentName}>{t.name}</Text>
              {t.description ? (
                <Text style={s.treatmentDesc} numberOfLines={2}>
                  {t.description}
                </Text>
              ) : null}
              <Text style={s.treatmentMeta}>{t.duration}</Text>
            </View>
            <View style={s.treatmentRight}>
              <Text style={s.treatmentPrice}>{t.price}</Text>
              <View style={[s.radio, active && s.radioActive]}>
                {active ? (
                  <MaterialDesignIcons
                    name="check"
                    size={13}
                    color={colors.white}
                  />
                ) : null}
              </View>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}
