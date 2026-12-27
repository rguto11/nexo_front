"use client";

import { Banner } from "@/components/ui/Banner";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/TextField";
import { AuthActions, AuthCard, type AuthCardProps } from "./AuthCard";

export type LoginCodeFormProps = {
  brand?: AuthCardProps["brand"];
  /** Where the code was sent, already masked (for example "a•••@empresa.com.br"). */
  destination: string;
  /** A message when the code was wrong or expired. */
  error?: string;
  onBack?: () => void;
};

/**
 * The second login step (a 6-digit code), as designed in the poc-v2.
 * Visual only in slice 0: the real code arrives with the real login in F1,
 * so nothing in the app renders this form yet.
 */
export function LoginCodeForm({ brand, destination, error, onBack }: LoginCodeFormProps) {
  return (
    <AuthCard
      brand={brand}
      title="Digite o código"
      description={`Enviamos o código para ${destination}.`}
    >
      <form onSubmit={(event) => event.preventDefault()}>
        <TextField
          label="Código de 6 números"
          variant="code"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          placeholder="000000"
          invalid={Boolean(error)}
        />
        {error ? <Banner tone="error">{error}</Banner> : null}
        <AuthActions>
          <Button type="submit" variant="primary" block disabled>
            Entrar
          </Button>
          <Button variant="ghost" block onClick={onBack}>
            Voltar
          </Button>
        </AuthActions>
      </form>
    </AuthCard>
  );
}
