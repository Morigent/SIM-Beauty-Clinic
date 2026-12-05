import { useMemo } from "react";
import { supabase, useSession } from "../supabase";
import type { AuthSession, UserRole } from "./types";

const AUTH_ERRORS: Record<string, string> = {
  invalid_credentials: "Wrong email or password.",
  email_not_confirmed:
    "Confirm your email address before logging in. Check your inbox.",
  user_already_exists: "An account with this email already exists. Log in instead.",
  weak_password: "Choose a password with at least 6 characters.",
  over_email_send_rate_limit:
    "Too many emails were sent. Try again in a few minutes.",
  over_request_rate_limit: "Too many attempts. Try again in a few minutes.",
};

/**
 * Backend-agnostic session hook so screens never depend directly on the
 * underlying auth SDK's Session shape.
 */
export function useAuthSession(): AuthSession | null | undefined {
  const session = useSession();
  const userId = session?.user.id ?? null;
  const email = session?.user.email ?? null;
  const isLoading = session === undefined;

  return useMemo(() => {
    if (isLoading) return undefined;
    if (!userId) return null;
    return { userId, email };
  }, [isLoading, userId, email]);
}

/** Signs in with email/password and returns the user's role on success. */
export async function signIn(
  email: string,
  password: string,
): Promise<{ error: string | null; role: UserRole | null }> {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  });
  if (error) {
    return {
      error: AUTH_ERRORS[error.code ?? ""] ?? error.message,
      role: null,
    };
  }
  const userId = data.user?.id;
  if (!userId) return { error: null, role: null };

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", userId)
    .maybeSingle();

  return {
    error: null,
    role: (profile?.role as UserRole | undefined) ?? "patient",
  };
}

export async function signUp(
  name: string,
  email: string,
  password: string,
): Promise<{ error: string | null; needsConfirmation: boolean }> {
  const { data, error } = await supabase.auth.signUp({
    email: email.trim(),
    password,
    options: { data: { full_name: name.trim() } },
  });
  if (error) {
    return {
      error: AUTH_ERRORS[error.code ?? ""] ?? error.message,
      needsConfirmation: false,
    };
  }
  return { error: null, needsConfirmation: data.session === null };
}

export async function signOut(): Promise<void> {
  await supabase.auth.signOut();
}
