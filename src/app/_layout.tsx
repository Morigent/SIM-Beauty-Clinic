import * as Notifications from "expo-notifications";
import {
  router,
  Stack,
  useRootNavigationState,
  type Href,
} from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useRef } from "react";
import { Platform } from "react-native";
import {
  recordNotificationEvent,
  resolveNotificationRoute,
} from "../lib/notificationService";

export default function RootLayout() {
  const rootNavigationState = useRootNavigationState();
  const isNavigationReady = Boolean(rootNavigationState?.key);
  const isReadyRef = useRef(isNavigationReady);
  const pendingHrefRef = useRef<Href | null>(null);
  const handledIdsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    isReadyRef.current = isNavigationReady;
    if (isNavigationReady && pendingHrefRef.current) {
      const target = pendingHrefRef.current;
      pendingHrefRef.current = null;
      router.push(target);
    }
  }, [isNavigationReady]);

  useEffect(() => {
    let cancelled = false;

    const handleNotificationResponse = (
      response: Notifications.NotificationResponse,
      lifecycle: "background_tap" | "cold_start",
    ) => {
      const id = response.notification.request.identifier;
      if (handledIdsRef.current.has(id)) return;
      handledIdsRef.current.add(id);

      const content = response.notification.request.content;
      const rawData =
        (content.data as Record<string, unknown> | undefined) ?? {};
      const resolved = resolveNotificationRoute(rawData);

      recordNotificationEvent({
        id: `${lifecycle}:${id}`,
        lifecycle,
        title: content.title ?? "LuxeDerm Notification",
        body: content.body ?? "",
        targetRoute: resolved.pathString,
        data: rawData,
        receivedAt: new Date().toLocaleTimeString(),
      });

      if (isReadyRef.current) {
        router.push(resolved.href);
      } else {
        pendingHrefRef.current = resolved.href;
      }
    };

    // a) Foreground listener saat notifikasi tiba ketika aplikasi aktif.
    const foregroundSubscription =
      Notifications.addNotificationReceivedListener((notification) => {
        const content = notification.request.content;
        const rawData =
          (content.data as Record<string, unknown> | undefined) ?? {};
        const resolved = resolveNotificationRoute(rawData);

        recordNotificationEvent({
          id: `fg:${notification.request.identifier}`,
          lifecycle: "foreground",
          title: content.title ?? "LuxeDerm Notification",
          body: content.body ?? "",
          targetRoute: resolved.pathString,
          data: rawData,
          receivedAt: new Date().toLocaleTimeString(),
        });
      });

    // b) Background / interactive listener saat banner notifikasi diketuk pengguna.
    const responseSubscription =
      Notifications.addNotificationResponseReceivedListener((response) => {
        handleNotificationResponse(response, "background_tap");
      });

    // c) Cold-Start: cek apakah aplikasi dibuka lewat ketukan notifikasi saat masih mati.
    if (Platform.OS !== "web") {
      Notifications.getLastNotificationResponseAsync()
        .then((response) => {
          if (cancelled || !response) return;
          handleNotificationResponse(response, "cold_start");
          Notifications.clearLastNotificationResponseAsync?.().catch(() => {});
        })
        .catch(() => {});
    }

    return () => {
      cancelled = true;
      foregroundSubscription.remove();
      responseSubscription.remove();
    };
  }, []);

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
        <Stack.Screen name="doctors" />
        <Stack.Screen name="doctor/index" options={{ headerShown: false }} />
        <Stack.Screen name="admin/index" options={{ headerShown: false }} />
      </Stack>
    </>
  );
}
