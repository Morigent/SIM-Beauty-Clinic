import MaterialDesignIcons from "@react-native-vector-icons/material-design-icons";
import { Pressable, Text, TextInput, View } from "react-native";
import { colors } from "../../../theme/tokens";
import type { ProfileDraft } from "../../../utils/api/types";
import { profileFormFieldsStyles as s } from "../../../theme/styles/mobile/profileForm.styles";

interface ProfileFormFieldsProps {
  email: string;
  draft: ProfileDraft;
  onChangeField: (key: keyof ProfileDraft, value: string) => void;
  pickingContact: boolean;
  contactNotice: string | null;
  onPickEmergencyContact: () => void;
}

export function ProfileFormFields({
  email,
  draft,
  onChangeField,
  pickingContact,
  contactNotice,
  onPickEmergencyContact,
}: ProfileFormFieldsProps) {
  return (
    <>
      <Text style={s.label}>Full name</Text>
      <TextInput
        style={s.input}
        value={draft.fullName}
        onChangeText={(v) => onChangeField("fullName", v)}
        placeholder="Your name"
        placeholderTextColor={colors.muted}
        autoCapitalize="words"
      />

      <Text style={s.label}>Email</Text>
      <TextInput
        style={s.input}
        value={email}
        editable={false}
        placeholder="you@example.com"
        placeholderTextColor={colors.muted}
        autoCapitalize="none"
        keyboardType="email-address"
      />

      <Text style={s.label}>Phone</Text>
      <TextInput
        style={s.input}
        value={draft.phone}
        onChangeText={(v) => onChangeField("phone", v)}
        placeholder="+62 812 0000 0000"
        placeholderTextColor={colors.muted}
        keyboardType="phone-pad"
      />

      <Text style={s.label}>Date of birth</Text>
      <TextInput
        style={s.input}
        value={draft.dob}
        onChangeText={(v) => onChangeField("dob", v)}
        placeholder="YYYY-MM-DD"
        placeholderTextColor={colors.muted}
      />

      <Text style={s.label}>Address</Text>
      <TextInput
        style={[s.input, s.multilineInput]}
        value={draft.address}
        onChangeText={(v) => onChangeField("address", v)}
        placeholder="Street, city"
        placeholderTextColor={colors.muted}
        multiline
      />

      <Text style={s.label}>Allergies (comma-separated)</Text>
      <TextInput
        style={s.input}
        value={draft.allergies}
        onChangeText={(v) => onChangeField("allergies", v)}
        placeholder="e.g. Retinol, Fragrance"
        placeholderTextColor={colors.muted}
      />

      <Text style={s.label}>Medical history</Text>
      <TextInput
        style={[s.input, s.multilineInput]}
        value={draft.medicalHistory}
        onChangeText={(v) => onChangeField("medicalHistory", v)}
        placeholder="Skin conditions or past procedures"
        placeholderTextColor={colors.muted}
        multiline
      />

      <View style={s.contactRow}>
        <Text style={s.label}>Emergency contact name</Text>
        <Pressable
          accessibilityRole="button"
          disabled={pickingContact}
          onPress={onPickEmergencyContact}
          style={s.contactBtn}
        >
          <MaterialDesignIcons
            name="contacts-outline"
            size={15}
            color={colors.inkSoft}
          />
          <Text style={s.contactBtnText}>
            {pickingContact ? "Opening…" : "Pick from Contacts"}
          </Text>
        </Pressable>
      </View>

      {contactNotice ? (
        <Text style={s.contactNotice}>{contactNotice}</Text>
      ) : null}

      <TextInput
        style={s.input}
        value={draft.emergencyName}
        onChangeText={(v) => onChangeField("emergencyName", v)}
        placeholder="Contact person"
        placeholderTextColor={colors.muted}
        autoCapitalize="words"
      />

      <Text style={s.label}>Emergency contact phone</Text>
      <TextInput
        style={s.input}
        value={draft.emergencyPhone}
        onChangeText={(v) => onChangeField("emergencyPhone", v)}
        placeholder="+62 812 0000 0000"
        placeholderTextColor={colors.muted}
        keyboardType="phone-pad"
      />
    </>
  );
}
