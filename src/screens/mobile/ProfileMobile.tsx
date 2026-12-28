import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, spacing } from "../../theme/tokens";
import { signOut, useAuthSession } from "../../utils/api/authApi";
import { loadProfile, saveProfile } from "../../utils/api/profileApi";
import type { ProfileDraft, UserRole } from "../../utils/api/types";
import { pickDeviceEmergencyContact } from "../../utils/device";
import { notify } from "../../utils/notify";
import { ProfileFormFields } from "./profile/ProfileFormFields";
import { ProfileGuestView } from "./profile/ProfileGuestView";
import { profileMobileStyles as s } from "../../theme/styles/mobile/profileMobile.styles";

const EMPTY_DRAFT: ProfileDraft = {
  fullName: "",
  phone: "",
  dob: "",
  address: "",
  allergies: "",
  medicalHistory: "",
  emergencyName: "",
  emergencyPhone: "",
};

export default function ProfileMobile() {
  const insets = useSafeAreaInsets();
  const session = useAuthSession();
  const userId = session?.userId;

  const [loadedForUser, setLoadedForUser] = useState<string | null>(null);
  const [role, setRole] = useState<UserRole>("patient");
  const [saving, setSaving] = useState(false);
  const [draft, setDraft] = useState<ProfileDraft>(EMPTY_DRAFT);
  const [pickingContact, setPickingContact] = useState(false);
  const [contactNotice, setContactNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    loadProfile()
      .then((profile) => {
        if (cancelled || !profile) return;
        setRole(profile.role);
        setDraft({
          fullName: profile.fullName,
          phone: profile.phone ?? "",
          dob: profile.dob ?? "",
          address: profile.address ?? "",
          allergies: profile.allergies.join(", "),
          medicalHistory: profile.medicalHistory ?? "",
          emergencyName: profile.emergencyName ?? "",
          emergencyPhone: profile.emergencyPhone ?? "",
        });
      })
      .catch((error: Error) => {
        if (!cancelled) notify(error.message);
      })
      .finally(() => {
        if (!cancelled) setLoadedForUser(userId);
      });
    return () => {
      cancelled = true;
    };
  }, [userId]);

  if (session === undefined) return <View style={s.screen} />;

  if (!session) {
    return (
      <ScrollView
        style={s.screen}
        contentContainerStyle={[
          s.content,
          { paddingBottom: spacing.xxl + insets.bottom },
        ]}
      >
        <ProfileGuestView />
      </ScrollView>
    );
  }

  if (loadedForUser !== userId) {
    return (
      <View style={s.loadingScreen}>
        <ActivityIndicator color={colors.tanDark} />
      </View>
    );
  }

  const updateField = (key: keyof ProfileDraft, value: string) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = async () => {
    if (saving) return;
    setSaving(true);
    const error = await saveProfile(draft);
    setSaving(false);
    notify(error ?? "Profile saved.");
  };

  const handlePickEmergencyContact = async () => {
    if (pickingContact) return;
    setPickingContact(true);
    setContactNotice(null);
    const result = await pickDeviceEmergencyContact();
    setPickingContact(false);

    if (!result.ok) {
      if (!result.canceled) {
        setContactNotice(result.error);
        notify(result.error);
      }
      return;
    }

    setDraft((prev) => ({
      ...prev,
      emergencyName: result.name ?? prev.emergencyName,
      emergencyPhone: result.phone ?? prev.emergencyPhone,
    }));
    if (result.warning) setContactNotice(result.warning);
  };

  return (
    <KeyboardAvoidingView
      style={s.screen}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={[
          s.content,
          { paddingBottom: spacing.xxl + insets.bottom },
        ]}
      >
        <Text style={s.title}>Your profile</Text>
        <Text style={s.subtitle}>Complete your details to book faster.</Text>

        <ProfileFormFields
          email={session.email ?? ""}
          draft={draft}
          onChangeField={updateField}
          pickingContact={pickingContact}
          contactNotice={contactNotice}
          onPickEmergencyContact={handlePickEmergencyContact}
        />

        <Pressable
          style={({ pressed }) => [
            s.primaryBtn,
            pressed && s.primaryBtnPressed,
          ]}
          disabled={saving}
          onPress={handleSave}
        >
          <Text style={s.primaryBtnText}>
            {saving ? "Saving..." : "Save Profile"}
          </Text>
        </Pressable>

        <Pressable
          style={s.recordsBtn}
          onPress={() => router.push("/records")}
        >
          <Text style={s.recordsBtnText}>View Medical Records</Text>
        </Pressable>

        {role === "admin" ? (
          <Pressable style={s.adminBtn} onPress={() => router.push("/admin")}>
            <Text style={s.adminBtnText}>Open Admin Dashboard</Text>
          </Pressable>
        ) : null}

        <View style={s.signOutRow}>
          <Pressable
            onPress={async () => {
              await signOut();
              setLoadedForUser(null);
            }}
          >
            <Text style={s.signOutText}>Sign out</Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
