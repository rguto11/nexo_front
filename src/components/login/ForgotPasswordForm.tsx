"use client";

import { Banner } from "@/components/ui/Banner";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/TextField";
import { AuthActions, AuthCard, type AuthCardProps } from "./AuthCard";

export type ForgotPasswordFormProps = {
  brand?: AuthCardProps["brand"];
  /**
   * A message about the FORMAT of the e-mail ("Digite um e-mail válido."). It never says
   * whether the e-mail has an account, so the screen does not reveal who is registered.
   */
  error?: string;
  /** Locks the form while the request is in flight. */
  pending?: boolean;
  /** The request was sent: the card turns into a confirmation, the same whether or not the e-mail exists. */
  sent?: boolean;
  /** The e-mail typed, shown back in the confirmation. */
  sentTo?: string;
  onBack?: () => void;
  onResend?: () => void;
};

/**
 * "Forgot my password": the person types the e-mail and gets a link to create a new
 * password. After sending, the card shows a confirmation.
 * Visual only in slice 0: it arrives with the real login (F1).
 */
export function ForgotPasswordForm({ brand, error, pending = false, sent = false, sentTo, onBack, onResend }: ForgotPasswordFormProps) {
  if (sent) {
    return (
      <AuthCard
        brand={brand}
        title="Confira seu e-mail"
        description={
          sentTo ? (
            <>
              Se <strong>{sentTo}</strong> tiver cadastro, o link para criar uma nova senha chega em instantes.
            </>
          ) : (
            "Se o e-mail tiver cadastro, o link para criar uma nova senha chega em instantes."
          )
        }
      >
        <AuthActions>
          <Button variant="primary" block onClick={onBack}>
            Voltar ao login
          </Button>
          <Button variant="ghost" block onClick={onResend} disabled={pending}>
            {pending ? "Reenviando…" : "Reenviar e-mail"}
          </Button>
        </AuthActions>
      </AuthCard>
    );
  }

  return (
    <AuthCard brand={brand} title="Esqueci minha senha" description="Enviaremos um link para criar uma nova senha.">
      <form onSubmit={(event) => event.preventDefault()}>
        <TextField label="E-mail" type="email" autoComplete="username" invalid={Boolean(error)} disabled={pending} />
        {error ? <Banner tone="error">{error}</Banner> : null}
        <AuthActions>
          <Button type="submit" variant="primary" block disabled>
            {pending ? "Enviando…" : "Enviar link"}
          </Button>
          <Button variant="ghost" block onClick={onBack}>
            Voltar ao login
          </Button>
        </AuthActions>
      </form>
    </AuthCard>
  );
}
