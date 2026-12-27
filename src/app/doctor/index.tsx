import { useCallback, useEffect, useState } from "react";
import { View } from "react-native";
import {
  DoctorLogin,
  DoctorUnauthorizedView,
} from "../../screens/doctor/DoctorLogin";
import { DoctorPortal } from "../../screens/doctor/DoctorPortal";
import { doctorStyles as s } from "../../theme/styles/routes/doctor.styles";
import { signOut, useAuthSession } from "../../utils/api/authApi";
import { loadProfile } from "../../utils/api/profileApi";
import type { UserRole } from "../../utils/api/types";
import { notify } from "../../utils/notify";

export default function Doctor() {
  const session = useAuthSession();
  const userId = session?.userId;
  const [roleState, setRoleState] = useState<{
    userId: string;
    role: UserRole | null;
  } | null>(null);

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    loadProfile()
      .then((profile) => {
        if (cancelled) return;
        setRoleState({ userId, role: profile?.role ?? null });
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
  }, [userId]);

  const handleSignOut = useCallback(async () => {
    await signOut();
    setRoleState(null);
  }, []);

  if (session === undefined) return <View style={s.screen} />;
  if (!session) return <DoctorLogin />;
  if (!roleState || roleState.userId !== userId) return <View style={s.screen} />;

  if (roleState.role !== "doctor") {
    return (
      <DoctorUnauthorizedView
        email={session.email}
        onSignOut={handleSignOut}
      />
    );
  }

  return <DoctorPortal email={session.email} onSignOut={handleSignOut} />;
}
