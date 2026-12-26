"use client";

import { useState } from "react";

import { api } from "@/lib/api/client";
import type { Role } from "@/lib/api/types";
import { setStoredAuth } from "@/lib/auth/storage";
import { LoginForm, type LoginError } from "./LoginForm";
import styles from "./Login.module.css";

const UNREACHABLE: LoginError = {
  kind: "unreachable",
  message: "Não foi possível falar com o servidor. Confira se o back está no ar e tente de novo.",
};

/** The login page: the form plus the call to `POST /login`. */
export function LoginScreen({ onLoggedIn }: { onLoggedIn: (role: Role) => void }) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<LoginError | null>(null);

  async function submit(key: string) {
    setPending(true);
    setError(null);
    try {
      const { data, error: apiError } = await api.POST("/login", { body: { key } });
      if (data) {
        setStoredAuth({ token: data.token, role: data.role });
        onLoggedIn(data.role);
        return;
      }
      if (apiError && "code" in apiError && (apiError.code === "invalid_key" || apiError.code === "login_disabled")) {
        setError({ kind: apiError.code, message: apiError.message });
      } else {
        setError({ kind: "unexpected", message: "Não foi possível entrar agora. Tente de novo em instantes." });
      }
    } catch {
      // fetch itself failed: the server is off, or the address is wrong.
      setError(UNREACHABLE);
    } finally {
      setPending(false);
    }
  }

  return (
    <main className={styles.screen}>
      <LoginForm onSubmit={submit} pending={pending} error={error} />
    </main>
  );
}
