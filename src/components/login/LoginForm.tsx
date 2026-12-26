"use client";

import { useId, useState, type FormEvent } from "react";

import { Banner } from "@/components/ui/Banner";
import { Button } from "@/components/ui/Button";
import { Tag } from "@/components/ui/Tag";
import { Brand } from "./Brand";
import styles from "./Login.module.css";

/** Why a login attempt did not work. `message` is already in Portuguese. */
export type LoginError = {
  kind: "invalid_key" | "login_disabled" | "unreachable" | "unexpected";
  message: string;
};

export type LoginFormProps = {
  onSubmit: (key: string) => void;
  /** The request is in flight: the button is locked so the key is not sent twice. */
  pending?: boolean;
  error?: LoginError | null;
};

/**
 * The development login: one field for the access key the server was configured
 * with. It is replaced by e-mail, password and a 6-digit code in F1.
 */
export function LoginForm({ onSubmit, pending = false, error = null }: LoginFormProps) {
  const [key, setKey] = useState("");
  const fieldId = useId();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (key.trim()) onSubmit(key.trim());
  }

  return (
    <div className={styles.card} role="dialog" aria-modal="false" aria-labelledby="login-title">
      <div className={styles.brandRow}>
        <Brand />
        <Tag tone="warn" className={styles.brandTag}>
          desenvolvimento
        </Tag>
      </div>
      <h1 id="login-title" className={styles.title}>
        Entrar no NEXO
      </h1>
      <p className={styles.sub}>Digite a chave de acesso configurada neste servidor. É um login provisório da fase de migração.</p>

      <form onSubmit={handleSubmit} noValidate>
        <div className={styles.field}>
          <label htmlFor={fieldId}>Chave de acesso</label>
          <input
            id={fieldId}
            type="password"
            autoComplete="off"
            value={key}
            onChange={(event) => setKey(event.target.value)}
            aria-invalid={error?.kind === "invalid_key" || undefined}
            required
          />
        </div>
        {error ? <Banner tone="error">{error.message}</Banner> : null}
        <Button type="submit" variant="primary" block disabled={pending || key.trim() === ""}>
          {pending ? "Entrando…" : error?.kind === "unreachable" ? "Tentar de novo" : "Entrar"}
        </Button>
      </form>
    </div>
  );
}
