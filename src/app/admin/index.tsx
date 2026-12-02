import { Stack, router } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, fonts, fontSize, radius, spacing } from "../../theme/style";
import {
  loadAdminDashboard,
  loadProfile,
  signIn,
  signOut,
  updateAppointmentStatus,
  useAuthSession,
  type AdminDashboardData,
  type AppointmentStatus,
  type UserRole,
} from "../../utils/data";
import { notify } from "../../utils/notify";

function formatAppointmentTime(iso: string): string {
  const date = new Date(iso);
  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function Admin() {
  const insets = useSafeAreaInsets();
  const session = useAuthSession();
  const userId = session?.userId;
  const [roleState, setRoleState] = useState<{
    userId: string;
    role: UserRole | null;
  } | null>(null);
  const [dashboard, setDashboard] = useState<AdminDashboardData | null>(null);
  const [loadingDashboard, setLoadingDashboard] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const refreshDashboard = useCallback(async () => {
    setLoadingDashboard(true);
    try {
      const data = await loadAdminDashboard();
      setDashboard(data);
    } catch (error) {
      notify(error instanceof Error ? error.message : "Failed to load admin data.");
    } finally {
      setLoadingDashboard(false);
    }
  }, []);

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    loadProfile()
      .then((profile) => {
        if (cancelled) return;
        const role = profile?.role ?? null;
        setRoleState({ userId, role });
        if (role === "admin") {
          void refreshDashboard();
        }
      })
      .catch((error: Error) => {
        if (!cancelled) {
          setRoleState({ userId, role: null });
          notify(error.message);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [userId, refreshDashboard]);

  if (session === undefined) {
    return <View style={s.screen} />;
  }

  if (!session) {
    return <AdminLogin />;
  }

  if (!roleState || roleState.userId !== userId) {
    return <View style={s.screen} />;
  }

  if (roleState.role !== "admin") {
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
        <Stack.Screen options={{ title: "Admin", headerShown: false }} />
        <View style={s.loginCard}>
          <Text style={s.title}>Admin</Text>
          <Text style={s.subtitle}>
            Signed in as {session.email ?? "patient"}. Admin role is required.
          </Text>
          <Pressable
            style={s.button}
            onPress={async () => {
              await signOut();
              setRoleState(null);
              setDashboard(null);
            }}
          >
            <Text style={s.buttonText}>Sign out</Text>
          </Pressable>
          <Pressable
            style={s.outline}
            onPress={() => router.replace("/user")}
          >
            <Text style={s.outlineText}>Back to booking</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  const handleStatusChange = async (id: string, status: AppointmentStatus) => {
    setUpdatingId(id);
    const error = await updateAppointmentStatus(id, status);
    setUpdatingId(null);
    if (error) {
      notify(error);
      return;
    }
    await refreshDashboard();
  };

  const stats = [
    { label: "Bookings", value: String(dashboard?.bookingsCount ?? 0) },
    { label: "Clients", value: String(dashboard?.clientsCount ?? 0) },
    { label: "Services", value: String(dashboard?.servicesCount ?? 0) },
  ];

  return (
    <ScrollView
      style={s.screen}
      contentContainerStyle={[
        s.content,
        {
          paddingTop: spacing.xl + insets.top,
          paddingBottom: spacing.xxl + insets.bottom,
        },
      ]}
    >
      <Stack.Screen options={{ title: "Admin", headerShown: false }} />

      <View style={s.headerRow}>
        <View>
          <Text style={s.title}>Admin</Text>
          <Text style={s.subtitle}>
            Clinic operations ({session.email ?? "admin"})
          </Text>
        </View>
        <View style={s.actionsRow}>
          <Pressable
            style={s.outline}
            disabled={loadingDashboard}
            onPress={refreshDashboard}
          >
            <Text style={s.outlineText}>
              {loadingDashboard ? "Refreshing..." : "Refresh"}
            </Text>
          </Pressable>
          <Pressable
            style={s.outline}
            onPress={async () => {
              await signOut();
              setRoleState(null);
              setDashboard(null);
            }}
          >
            <Text style={s.outlineText}>Sign out</Text>
          </Pressable>
        </View>
      </View>

      <View style={s.row}>
        {stats.map((stat) => (
          <View key={stat.label} style={s.card}>
            <Text style={s.value}>{stat.value}</Text>
            <Text style={s.label}>{stat.label}</Text>
          </View>
        ))}
      </View>

      <Text style={s.sectionTitle}>Recent appointments</Text>
      {dashboard && dashboard.recentAppointments.length > 0 ? (
        <View style={s.list}>
          {dashboard.recentAppointments.map((item) => {
            const isUpdating = updatingId === item.id;
            const canAct =
              item.status === "pending" || item.status === "confirmed";
            return (
              <View key={item.id} style={s.appointmentCard}>
                <View style={s.appointmentTop}>
                  <Text style={s.appointmentPatient}>{item.patientName}</Text>
                  <Text style={s.statusBadge}>
                    {item.status.replace("_", " ")}
                  </Text>
                </View>
                <Text style={s.appointmentMeta}>
                  {item.treatmentName} · {item.doctorName}
                </Text>
                <Text style={s.appointmentTime}>
                  {formatAppointmentTime(item.startsAt)}
                </Text>
                {canAct ? (
                  <View style={s.actionsRow}>
                    {item.status === "pending" ? (
                      <Pressable
                        style={s.actionBtn}
                        disabled={isUpdating}
                        onPress={() => handleStatusChange(item.id, "confirmed")}
                      >
                        <Text style={s.actionBtnText}>Confirm</Text>
                      </Pressable>
                    ) : null}
                    <Pressable
                      style={s.actionBtn}
                      disabled={isUpdating}
                      onPress={() => handleStatusChange(item.id, "completed")}
                    >
                      <Text style={s.actionBtnText}>Complete</Text>
                    </Pressable>
                    <Pressable
                      style={s.outline}
                      disabled={isUpdating}
                      onPress={() => handleStatusChange(item.id, "cancelled")}
                    >
                      <Text style={s.outlineText}>Cancel</Text>
                    </Pressable>
                  </View>
                ) : null}
              </View>
            );
          })}
        </View>
      ) : (
        <Text style={s.subtitle}>
          {loadingDashboard ? "Loading appointments..." : "No appointments yet."}
        </Text>
      )}
    </ScrollView>
  );
}

function AdminLogin() {
  const insets = useSafeAreaInsets();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const submit = async () => {
    if (submitting) return;
    if (!email.trim() || !password.trim()) {
      setError("Enter admin email and password.");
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
    if (result.role !== "admin") {
      await signOut();
      setSubmitting(false);
      setError("This account does not have admin access.");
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
      <Stack.Screen options={{ title: "Admin", headerShown: false }} />

      <View style={s.loginCard}>
        <Text style={s.title}>Admin</Text>
        <Text style={s.subtitle}>Sign in with an admin account.</Text>

        <TextInput
          style={s.input}
          value={email}
          onChangeText={(text) => {
            setEmail(text);
            setError("");
          }}
          placeholder="admin@luxederm.com"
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

        <Pressable style={s.button} disabled={submitting} onPress={submit}>
          <Text style={s.buttonText}>
            {submitting ? "Signing in..." : "Enter"}
          </Text>
        </Pressable>

        <Text style={s.demoHint}>Demo: admin@luxederm.com · admin123</Text>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  content: {
    padding: spacing.xl,
    gap: spacing.lg,
    paddingTop: spacing.section,
    maxWidth: 760,
    width: "100%",
    alignSelf: "center",
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: spacing.md,
  },
  loginScreen: {
    flex: 1,
    backgroundColor: colors.cream,
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.xl,
  },
  loginCard: {
    width: "100%",
    maxWidth: 360,
    padding: spacing.xl,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.ink,
    borderBottomWidth: 4,
    borderRadius: radius.md,
    gap: spacing.md,
  },
  title: {
    fontFamily: fonts.heading,
    fontSize: fontSize.h2,
    color: colors.inkSoft,
  },
  sectionTitle: {
    fontFamily: fonts.heading,
    fontSize: fontSize.h3,
    color: colors.inkSoft,
  },
  subtitle: {
    fontFamily: fonts.body,
    fontSize: fontSize.small,
    color: colors.body,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    fontFamily: fonts.body,
    fontSize: fontSize.base,
    color: colors.inkSoft,
    backgroundColor: colors.cream,
  },
  error: {
    fontFamily: fonts.body,
    fontSize: fontSize.small,
    color: "#B3261E",
  },
  button: {
    paddingVertical: spacing.md,
    borderRadius: radius.sm,
    backgroundColor: colors.tan,
    alignItems: "center",
  },
  buttonText: {
    fontFamily: fonts.bodyMedium,
    fontSize: fontSize.base,
    color: colors.white,
  },
  demoHint: {
    fontFamily: fonts.body,
    fontSize: fontSize.caption,
    color: colors.muted,
    textAlign: "center",
  },
  row: { flexDirection: "row", gap: spacing.md },
  card: {
    flex: 1,
    padding: spacing.lg,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.ink,
    borderBottomWidth: 4,
    borderRadius: radius.md,
    gap: spacing.xs,
  },
  value: {
    fontFamily: fonts.heading,
    fontSize: fontSize.price,
    color: colors.tanDark,
  },
  label: {
    fontFamily: fonts.body,
    fontSize: fontSize.caption,
    color: colors.muted,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  list: { gap: spacing.md },
  appointmentCard: {
    padding: spacing.lg,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.ink,
    borderBottomWidth: 4,
    borderRadius: radius.md,
    gap: spacing.xs,
  },
  appointmentTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: spacing.sm,
  },
  appointmentPatient: {
    fontFamily: fonts.bodyMedium,
    fontSize: fontSize.base,
    color: colors.inkSoft,
  },
  statusBadge: {
    fontFamily: fonts.bodyMedium,
    fontSize: fontSize.caption,
    color: colors.tanDark,
    textTransform: "capitalize",
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.pill,
    backgroundColor: colors.blushSoft,
  },
  appointmentMeta: {
    fontFamily: fonts.body,
    fontSize: fontSize.small,
    color: colors.body,
  },
  appointmentTime: {
    fontFamily: fonts.body,
    fontSize: fontSize.caption,
    color: colors.muted,
    marginBottom: spacing.xs,
  },
  actionsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
    alignItems: "center",
  },
  actionBtn: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.sm,
    backgroundColor: colors.tan,
  },
  actionBtnText: {
    fontFamily: fonts.bodyMedium,
    fontSize: fontSize.small,
    color: colors.white,
  },
  outline: {
    alignSelf: "flex-start",
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.sm,
  },
  outlineText: {
    fontFamily: fonts.body,
    fontSize: fontSize.small,
    color: colors.body,
  },
});
