"use client";

import { useState, type FormEvent } from "react";

import { Banner } from "@/components/ui/Banner";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/TextField";
import { AuthActions, AuthCard, type AuthCardProps } from "./AuthCard";

/** Why a login attempt did not work. `message` is already in Portuguese. */
export type LoginError = {
  kind: "invalid_key" | "login_disabled" | "unreachable" | "unexpected";
  message: string;
};

export type LoginFormProps = {
  /** The logo at the top of the card (see `AuthCard`). */
  brand?: AuthCardProps["brand"];
  onSubmit: (key: string) => void;
  /** The request is in flight: the button is locked so the key is not sent twice. */
  pending?: boolean;
  error?: LoginError | null;
};

/**
 * The development login: one field for the access key the server was configured\n * with. It is replaced by e-mail, password and a 6-digit code in F1\n * (see `EmailPasswordForm` and `LoginCodeForm`, which already show that design).
 */
export function LoginForm({ brand, onSubmit, pending = false, error = null }: LoginFormProps) {
  const [key, setKey] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (key.trim()) onSubmit(key.trim());
  }

  return (
    <AuthCard
      brand={brand}
      tag={{ label: "desenvolvimento" }}
      title="Entrar no NEXO"
    >
      <form onSubmit={handleSubmit} noValidate>
        <TextField
          label="Chave de acesso"
          type="password"
          autoComplete="off"
          value={key}
          onChange={(event) => setKey(event.target.value)}
          invalid={error?.kind === "invalid_key"}
          required
        />
        {error ? <Banner tone="error">{error.message}</Banner> : null}
        <AuthActions>
          <Button type="submit" variant="primary" block disabled={pending || key.trim() === ""}>
            {pending ? "Entrando…" : error?.kind === "unreachable" ? "Tentar de novo" : "Entrar"}
          </Button>
        </AuthActions>
      </form>
    </AuthCard>
  );
}
