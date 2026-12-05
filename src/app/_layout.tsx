import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Platform } from "react-native";

export default function RootLayout() {
  return (
    <>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          gestureEnabled: true,
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="sign-in"
          options={{ presentation: Platform.OS === "web" ? "card" : "modal" }}
        />
        <Stack.Screen name="doctor/index" />
        <Stack.Screen name="admin/index" options={{ headerShown: false }} />
      </Stack>
    </>
  );
}
