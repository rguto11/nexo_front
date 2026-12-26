"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { homeFor } from "@/lib/api/types";
import { useAuth } from "@/lib/auth/useAuth";

/** The front door: sends each person to their area, or to the login. */
export default function RootPage() {
  const router = useRouter();
  const auth = useAuth();
  const role = auth?.role;

  useEffect(() => {
    router.replace(role ? homeFor(role) : "/login");
  }, [role, router]);

  return null;
}
