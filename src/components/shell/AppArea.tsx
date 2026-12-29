"use client";

import { Fragment, useState, type ReactNode } from "react";

import type { Role } from "@/lib/api/types";
import { RoleGate } from "@/lib/auth/RoleGate";
import { clearStoredAuth } from "@/lib/auth/storage";
import { useAuth } from "@/lib/auth/useAuth";
import { AppShell } from "./AppShell";

const ROLES_BY_AREA: Record<"app" | "admin", readonly Role[]> = {
  // The account owner also uses the product, so `admin` may open /app.
  app: ["user", "admin"],
  admin: ["admin"],
};

/** One of the two areas after login: the role gate plus the app shell. */
export function AppArea({ area, children }: { area: "app" | "admin"; children: ReactNode }) {
  const auth = useAuth();
  // "Nova conversa" gives the main area a new key: the chat is rebuilt empty, and the one it replaces
  // discards its conversation on the server as it goes away.
  const [conversation, setConversation] = useState(0);

  return (
    <RoleGate allow={ROLES_BY_AREA[area]}>
      {auth ? (
        <AppShell
          area={area}
          role={auth.role}
          // Clearing the login makes the gate send the person back to /login.
          onLogout={clearStoredAuth}
          onNewConversation={() => setConversation((value) => value + 1)}
        >
          <Fragment key={conversation}>{children}</Fragment>
        </AppShell>
      ) : null}
    </RoleGate>
  );
}
