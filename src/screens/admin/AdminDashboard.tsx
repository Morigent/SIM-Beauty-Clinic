import { Stack } from "expo-router";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { spacing } from "../../theme/tokens";
import type {
  AdminDashboardData,
  AppointmentStatus,
} from "../../utils/api/types";
import { adminStyles as s } from "../../theme/styles/routes/admin.styles";

function formatAppointmentTime(iso: string): string {
  return new Date(iso).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function AdminDashboard({
  email,
  dashboard,
  loading,
  updatingId,
  onRefresh,
  onSignOut,
  onStatusChange,
}: {
  email: string | null;
  dashboard: AdminDashboardData | null;
  loading: boolean;
  updatingId: string | null;
  onRefresh: () => void;
  onSignOut: () => void;
  onStatusChange: (id: string, status: AppointmentStatus) => void;
}) {
  const insets = useSafeAreaInsets();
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
          <Text style={s.subtitle}>Clinic operations ({email ?? "admin"})</Text>
        </View>
        <View style={s.actionsRow}>
          <Pressable
            style={s.outline}
            disabled={loading}
            onPress={onRefresh}
          >
            <Text style={s.outlineText}>
              {loading ? "Refreshing..." : "Refresh"}
            </Text>
          </Pressable>
          <Pressable style={s.outline} onPress={onSignOut}>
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
                        onPress={() => onStatusChange(item.id, "confirmed")}
                      >
                        <Text style={s.actionBtnText}>Confirm</Text>
                      </Pressable>
                    ) : null}
                    <Pressable
                      style={s.actionBtn}
                      disabled={isUpdating}
                      onPress={() => onStatusChange(item.id, "completed")}
                    >
                      <Text style={s.actionBtnText}>Complete</Text>
                    </Pressable>
                    <Pressable
                      style={s.outline}
                      disabled={isUpdating}
                      onPress={() => onStatusChange(item.id, "cancelled")}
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
          {loading ? "Loading appointments..." : "No appointments yet."}
        </Text>
      )}
    </ScrollView>
  );
}
