import { Stack, router } from "expo-router";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors } from "../../theme/tokens";
import { signIn, signUp } from "../../utils/api/authApi";
import { notify } from "../../utils/notify";
import { signInStyles as s } from "../../theme/styles/routes/signIn.styles";

export function SignInScreen() {
  const insets = useSafeAreaInsets();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const isLogin = mode === "login";

  const handleSubmit = async () => {
    if (submitting) return;
    if (!email.trim() || !password.trim() || (!isLogin && !name.trim())) {
      notify("Please fill in all fields.");
      return;
    }

    setSubmitting(true);
    if (isLogin) {
      const { error, role } = await signIn(email, password);
      setSubmitting(false);
      if (error) {
        notify(error);
        return;
      }
      const destination =
        role === "admin" ? "/admin" : role === "doctor" ? "/doctor" : "/user";
      router.replace(destination);
      return;
    }

    const { error, needsConfirmation } = await signUp(name, email, password);
    setSubmitting(false);
    if (error) {
      notify(error);
      return;
    }
    if (needsConfirmation) {
      notify("Account created. Confirm your email address, then log in.");
      setMode("login");
      return;
    }
    router.replace("/profile");
  };

  return (
    <KeyboardAvoidingView
      style={[s.screen, { paddingBottom: insets.bottom }]}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <Stack.Screen options={{ title: isLogin ? "Log In" : "Create Account" }} />
      <View style={s.card}>
        <Text style={s.title}>
          {isLogin ? "Welcome Back" : "Create Account"}
        </Text>
        <Text style={s.subtitle}>
          {isLogin
            ? "Log in to continue your glow journey"
            : "Join LuxeDerm and start your glow journey"}
        </Text>

        {!isLogin ? (
          <>
            <Text style={s.label}>Full Name</Text>
            <TextInput
              style={s.input}
              placeholder="Your name"
              placeholderTextColor={colors.muted}
              value={name}
              onChangeText={setName}
              autoCapitalize="words"
              autoComplete="name"
              textContentType="name"
            />
          </>
        ) : null}

        <Text style={s.label}>Email</Text>
        <TextInput
          style={s.input}
          placeholder="you@example.com"
          placeholderTextColor={colors.muted}
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          autoComplete="email"
          textContentType="emailAddress"
        />

        <Text style={s.label}>Password</Text>
        <TextInput
          style={s.input}
          placeholder="••••••••"
          placeholderTextColor={colors.muted}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoComplete={isLogin ? "password" : "new-password"}
        />

        <Pressable
          style={({ pressed }) => [s.button, pressed && s.buttonPressed]}
          onPress={handleSubmit}
        >
          <Text style={s.buttonText}>
            {isLogin ? "Log In" : "Create Account"}
          </Text>
        </Pressable>

        <Pressable onPress={() => setMode(isLogin ? "signup" : "login")}>
          <Text style={s.link}>
            {isLogin ? "Don't have an account? " : "Already have an account? "}
            <Text style={s.linkStrong}>
              {isLogin ? "Create Account" : "Log In"}
            </Text>
          </Text>
        </Pressable>

        {isLogin ? (
          <Text style={s.link}>Demo: ava@luxederm.com · ava123</Text>
        ) : null}
      </View>
    </KeyboardAvoidingView>
  );
}
