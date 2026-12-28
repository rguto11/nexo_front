"use client";

import { useRouter } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";

import { AuthScreen } from "@/components/login/AuthScreen";
import { LoginScreen } from "@/components/login/LoginScreen";
import { SessionExpiredCard } from "@/components/login/SessionExpiredCard";
import { homeFor } from "@/lib/api/types";
import { clearSignedOut, peekSignedOut, subscribeAuth } from "@/lib/auth/storage";
import { useAuth } from "@/lib/auth/useAuth";

export default function LoginPage() {
  const router = useRouter();
  const auth = useAuth();
  const role = auth?.role;
  // True when the server ended the access (expired token): say so before the form.
  // The server render cannot see sessionStorage, so it always starts as false.
  const signedOut = useSyncExternalStore(subscribeAuth, peekSignedOut, () => false);

  // Someone who is already logged in does not need this screen.
  useEffect(() => {
    if (role) router.replace(homeFor(role));
  }, [role, router]);

  if (signedOut) {
    return (
      <AuthScreen>
        <SessionExpiredCard onSignIn={clearSignedOut} />
      </AuthScreen>
    );
  }
  return <LoginScreen onLoggedIn={(loggedRole) => router.replace(homeFor(loggedRole))} />;
}
