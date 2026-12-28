"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";

import { api } from "@/lib/api/client";
import { homeFor, type Role } from "@/lib/api/types";
import { clearStoredAuth, markSignedOut, setStoredAuth } from "./storage";
import { useAuth } from "./useAuth";

/**
 * Sends people to the right place by role. It is NOT a security barrier:
 * anyone can edit what the browser stores. The API decides who may see what
 * (a `user` calling /admin gets 403); this only avoids showing a screen that
 * would not work.
 *
 * - no login: to /login;
 * - a role that does not belong here: to that role's home;
 * - otherwise it asks the API who the token belongs to (`GET /api/me`), and
 *   trusts that answer over whatever the browser had stored.
 */
export function RoleGate({ allow, children }: { allow: readonly Role[]; children: ReactNode }) {
  const router = useRouter();
  const auth = useAuth();
  const allowKey = allow.join(",");
  const allowed = auth !== null && allow.includes(auth.role);
  const token = auth?.token;
  const storedRole = auth?.role;

  useEffect(() => {
    if (token === undefined || storedRole === undefined) {
      router.replace("/login");
      return;
    }
    if (!allowKey.split(",").includes(storedRole)) {
      router.replace(homeFor(storedRole));
    }
  }, [token, storedRole, allowKey, router]);

  useEffect(() => {
    if (token === undefined || storedRole === undefined) return;
    let cancelled = false;

    api
      .GET("/api/me")
      .then(({ data, response }) => {
        if (cancelled) return;
        if (response.status === 401) {
          markSignedOut(); // the login screen says "Por segurança, você saiu"
          clearStoredAuth(); // expired or invalid token: back to /login
        } else if (data && data.role !== storedRole) {
          setStoredAuth({ token, role: data.role });
        }
      })
      .catch(() => {
        // The server is unreachable. Keep the screen; the next call will say so.
      });

    return () => {
      cancelled = true;
    };
  }, [token, storedRole]);

  return allowed ? <>{children}</> : null;
}
