"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { LoginScreen } from "@/components/login/LoginScreen";
import { homeFor } from "@/lib/api/types";
import { useAuth } from "@/lib/auth/useAuth";

export default function LoginPage() {
  const router = useRouter();
  const auth = useAuth();
  const role = auth?.role;

  // Someone who is already logged in does not need this screen.
  useEffect(() => {
    if (role) router.replace(homeFor(role));
  }, [role, router]);

  return <LoginScreen onLoggedIn={(loggedRole) => router.replace(homeFor(loggedRole))} />;
}
