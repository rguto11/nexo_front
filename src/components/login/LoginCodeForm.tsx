"use client";

import { useId } from "react";

import { Button } from "@/components/ui/Button";
import { Tag } from "@/components/ui/Tag";
import { Brand } from "./Brand";
import styles from "./Login.module.css";

/**
 * The second login step (a 6-digit code), as designed in the poc-v2.
 * Visual only in slice 0: the real code arrives with the real login in F1,
 * so nothing in the app renders this form yet.
 */
export function LoginCodeForm({ destination, onBack }: { destination: string; onBack?: () => void }) {
  const fieldId = useId();
  return (
    <div className={styles.card} role="dialog" aria-modal="false" aria-labelledby="login-code-title">
      <div className={styles.brandRow}>
        <Brand />
        <Tag tone="warn" className={styles.brandTag}>
          em breve
        </Tag>
      </div>
      <h1 id="login-code-title" className={styles.title}>
        Digite o código
      </h1>
      <p className={styles.sub}>Enviamos um código de 6 números para {destination}.</p>
      <form onSubmit={(event) => event.preventDefault()}>
        <div className={styles.field}>
          <label htmlFor={fieldId}>Código de 6 números</label>
          <input
            id={fieldId}
            className={styles.code}
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            placeholder="000000"
          />
        </div>
        <Button type="submit" variant="primary" block disabled>
          Entrar
        </Button>
        <Button variant="ghost" block className={styles.back} onClick={onBack}>
          Voltar
        </Button>
      </form>
    </div>
  );
}
