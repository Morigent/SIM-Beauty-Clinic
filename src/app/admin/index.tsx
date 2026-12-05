import { useCallback, useEffect, useState } from "react";
import { View } from "react-native";
import { AdminDashboard } from "../../screens/admin/AdminDashboard";
import {
  AdminLogin,
  AdminUnauthorizedView,
} from "../../screens/admin/AdminLogin";
import { adminStyles as s } from "../../theme/styles/routes/admin.styles";
import {
  loadAdminDashboard,
  updateAppointmentStatus,
} from "../../utils/api/adminApi";
import { signOut, useAuthSession } from "../../utils/api/authApi";
import { loadProfile } from "../../utils/api/profileApi";
import type {
  AdminDashboardData,
  AppointmentStatus,
  UserRole,
} from "../../utils/api/types";
import { notify } from "../../utils/notify";

export default function Admin() {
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
      setDashboard(await loadAdminDashboard());
    } catch (error) {
      notify(
        error instanceof Error ? error.message : "Failed to load admin data.",
      );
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
        if (role === "admin") void refreshDashboard();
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

  const handleSignOut = async () => {
    await signOut();
    setRoleState(null);
    setDashboard(null);
  };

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

  if (session === undefined) return <View style={s.screen} />;
  if (!session) return <AdminLogin />;
  if (!roleState || roleState.userId !== userId) return <View style={s.screen} />;

  if (roleState.role !== "admin") {
    return (
      <AdminUnauthorizedView
        email={session.email}
        onSignOut={handleSignOut}
      />
    );
  }

  return (
    <AdminDashboard
      email={session.email}
      dashboard={dashboard}
      loading={loadingDashboard}
      updatingId={updatingId}
      onRefresh={refreshDashboard}
      onSignOut={handleSignOut}
      onStatusChange={handleStatusChange}
    />
  );
}
