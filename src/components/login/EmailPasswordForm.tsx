"use client";

import { Banner } from "@/components/ui/Banner";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/TextField";
import { AuthActions, AuthCard, AuthLinks, type AuthCardProps } from "./AuthCard";

export type EmailPasswordFormProps = {
  brand?: AuthCardProps["brand"];
  /** A message when the e-mail or the password was wrong. */
  error?: string;
  /** A calm message, for example after a password change: "Senha alterada. Entre com a nova senha." */
  notice?: string;
  /** Locks the form while the request is in flight. */
  pending?: boolean;
  /** Opens "Esqueci minha senha" (`ForgotPasswordForm`). */
  onForgotPassword?: () => void;
};

/**
 * The first step of the real login (F1), as designed in the poc-v2: access is by
 * invitation, with the e-mail and password the person received. The second step
 * is the 6-digit code (`LoginCodeForm`); "Esqueci minha senha" leaves to `ForgotPasswordForm`.
 * Visual only in slice 0: nothing in the app renders it yet.
 */
export function EmailPasswordForm({ brand, error, notice, pending = false, onForgotPassword }: EmailPasswordFormProps) {
  return (
    <AuthCard
      brand={brand}
      title="Entrar no NEXO"
    >
      <form onSubmit={(event) => event.preventDefault()}>
        <TextField label="E-mail" type="email" autoComplete="username" invalid={Boolean(error)} disabled={pending} />
        <TextField label="Senha" type="password" autoComplete="current-password" invalid={Boolean(error)} disabled={pending} />
        <AuthLinks>
          <Button variant="ghost" onClick={onForgotPassword} disabled={pending}>
            Esqueci minha senha
          </Button>
        </AuthLinks>
        {notice && !error ? <Banner tone="info">{notice}</Banner> : null}
        {error ? <Banner tone="error">{error}</Banner> : null}
        <AuthActions>
          <Button type="submit" variant="primary" block disabled>
            {pending ? "Entrando…" : "Continuar"}
          </Button>
        </AuthActions>
      </form>
    </AuthCard>
  );
}
