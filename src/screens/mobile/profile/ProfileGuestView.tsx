import { router } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { profileGuestStyles as s } from "../../../theme/styles/mobile/profileGuest.styles";

export function ProfileGuestView() {
  return (
    <View style={s.card}>
      <Text style={s.title}>Your Profile</Text>
      <Text style={s.subtitle}>
        Sign in to save your skin profile, allergies, emergency contact, and
        track treatment appointments.
      </Text>
      <Pressable
        style={({ pressed }) => [s.primaryBtn, pressed && s.primaryBtnPressed]}
        onPress={() => router.push("/sign-in")}
      >
        <Text style={s.primaryBtnText}>Sign In / Create Account</Text>
      </Pressable>
      <Pressable style={s.adminBtn} onPress={() => router.push("/admin")}>
        <Text style={s.adminBtnText}>Clinic Admin Portal</Text>
      </Pressable>
    </View>
  );
}
