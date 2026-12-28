"use client";

import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/TextField";
import { AuthActions, AuthCard, type AuthCardProps } from "./AuthCard";

export type ResetPasswordFormProps = {
  brand?: AuthCardProps["brand"];
  /**
   * The rule shown under the new password. A placeholder: the real password rules
   * are decided with the real login (F1, card #90 of the back end).
   */
  passwordHint?: string;
  /** A message under the confirmation field, such as "As senhas não são iguais". */
  confirmError?: string;
  /** Locks the form while the request is in flight. */
  pending?: boolean;
  /** The link in the e-mail is no longer valid: the card offers to ask for a new one. */
  expired?: boolean;
  /** Asks for a new link (goes back to "Esqueci minha senha"). */
  onRequestNewLink?: () => void;
};

/**
 * The page the e-mail link opens: the person chooses a new password.
 * If the link expired, the card says so and offers a new link.
 * Visual only in slice 0: it arrives with the real login (F1).
 */
export function ResetPasswordForm({
  brand,
  passwordHint = "Use pelo menos 8 caracteres.",
  confirmError,
  pending = false,
  expired = false,
  onRequestNewLink,
}: ResetPasswordFormProps) {
  if (expired) {
    return (
      <AuthCard
        brand={brand}
        title="Este link venceu"
        description="Peça um novo para continuar."
      >
        <AuthActions>
          <Button variant="primary" block onClick={onRequestNewLink}>
            Pedir um novo link
          </Button>
        </AuthActions>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      brand={brand}
      title="Crie uma nova senha"
    >
      <form onSubmit={(event) => event.preventDefault()}>
        <TextField label="Nova senha" type="password" autoComplete="new-password" hint={passwordHint} disabled={pending} />
        <TextField
          label="Repita a nova senha"
          type="password"
          autoComplete="new-password"
          error={confirmError}
          disabled={pending}
        />
        <AuthActions>
          <Button type="submit" variant="primary" block disabled>
            {pending ? "Salvando…" : "Salvar nova senha"}
          </Button>
        </AuthActions>
      </form>
    </AuthCard>
  );
}
