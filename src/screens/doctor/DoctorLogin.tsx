import { Stack, router } from "expo-router";
import { useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, spacing } from "../../theme/tokens";
import { signIn, signOut } from "../../utils/api/authApi";
import { doctorStyles as s } from "../../theme/styles/routes/doctor.styles";

export function DoctorLogin() {
  const insets = useSafeAreaInsets();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const submit = async () => {
    if (submitting) return;
    if (!email.trim() || !password.trim()) {
      setError("Enter doctor email and password.");
      return;
    }

    setSubmitting(true);
    setError("");
    const result = await signIn(email, password);
    if (result.error) {
      setSubmitting(false);
      setError(result.error);
      return;
    }
    if (result.role !== "doctor") {
      await signOut();
      setSubmitting(false);
      setError("This account does not have doctor access.");
      return;
    }
    setSubmitting(false);
  };

  return (
    <View
      style={[
        s.loginScreen,
        {
          paddingTop: spacing.xl + insets.top,
          paddingBottom: spacing.xl + insets.bottom,
        },
      ]}
    >
      <Stack.Screen options={{ title: "Doctor", headerShown: false }} />
      <View style={s.loginCard}>
        <Text style={s.title}>Doctor Portal</Text>
        <Text style={s.subtitle}>
          Sign in with a doctor account to open medical records and upload
          before/after photos.
        </Text>

        <TextInput
          style={s.input}
          value={email}
          onChangeText={(text) => {
            setEmail(text);
            setError("");
          }}
          placeholder="dr.ava@luxederm.com"
          placeholderTextColor={colors.muted}
          autoCapitalize="none"
          keyboardType="email-address"
          autoComplete="email"
        />

        <TextInput
          style={s.input}
          value={password}
          onChangeText={(text) => {
            setPassword(text);
            setError("");
          }}
          placeholder="Password"
          placeholderTextColor={colors.muted}
          secureTextEntry
          onSubmitEditing={submit}
        />

        {error ? <Text style={s.error}>{error}</Text> : null}

        <Pressable
          style={[s.button, submitting && s.buttonDisabled]}
          disabled={submitting}
          onPress={submit}
        >
          <Text style={s.buttonText}>
            {submitting ? "Signing in..." : "Enter Doctor Portal"}
          </Text>
        </Pressable>

        <Text style={s.demoHint}>
          Demo: dr.ava@luxederm.com · doctor123
        </Text>
      </View>
    </View>
  );
}

export function DoctorUnauthorizedView({
  email,
  onSignOut,
}: {
  email: string | null;
  onSignOut: () => Promise<void>;
}) {
  const insets = useSafeAreaInsets();
  return (
    <View
      style={[
        s.loginScreen,
        {
          paddingTop: spacing.xl + insets.top,
          paddingBottom: spacing.xl + insets.bottom,
        },
      ]}
    >
      <Stack.Screen options={{ title: "Doctor", headerShown: false }} />
      <View style={s.loginCard}>
        <Text style={s.title}>Doctor Portal</Text>
        <Text style={s.subtitle}>
          Signed in as {email ?? "patient"}. Doctor role is required to open
          this page.
        </Text>
        <Pressable style={s.button} onPress={onSignOut}>
          <Text style={s.buttonText}>Sign out</Text>
        </Pressable>
        <Pressable style={s.outline} onPress={() => router.replace("/user")}>
          <Text style={s.outlineText}>Back to booking</Text>
        </Pressable>
      </View>
    </View>
  );
}
