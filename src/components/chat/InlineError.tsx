import type { ReactNode } from "react";

import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import styles from "./InlineError.module.css";

/** What went wrong, with the title and the one thing the person can do. All in plain words. */
const KINDS = {
  format: { title: "Esse formato não funciona", detail: "Envie um arquivo CSV ou XLSX.", action: "Escolher outro arquivo" },
  size: { title: "O arquivo é grande demais", detail: "O limite é de 50 MB.", action: "Escolher outro arquivo" },
  empty: { title: "Não encontrei dados no arquivo", detail: "A planilha está vazia ou sem linhas de dados.", action: "Escolher outro arquivo" },
  protected: { title: "O arquivo tem senha", detail: "Tire a senha e envie de novo.", action: "Escolher outro arquivo" },
  unreadable: { title: "Não consegui ler o arquivo", detail: "Ele pode estar corrompido ou ter senha.", action: "Escolher outro arquivo" },
  offline: { title: "Não consegui falar com o servidor", detail: "Confira a conexão e tente de novo.", action: "Tentar de novo" },
  "session-lost": { title: "A conversa foi reiniciada", detail: "Envie a planilha de novo.", action: "Escolher arquivo" },
  unexpected: { title: "Algo deu errado", detail: "Tente de novo em instantes.", action: "Tentar de novo" },
  analysis: { title: "Não consegui calcular isso", detail: "Tente perguntar de outro jeito.", action: "Perguntar de novo" },
  "ai-unavailable": { title: "A IA não respondeu agora", detail: "Os números continuam disponíveis. Tente de novo em instantes.", action: "Tentar de novo" },
} as const;

export type InlineErrorKind = keyof typeof KINDS;

/** An error shown inside the conversation: the file problems, the server out of reach or restarted, a failed calculation, the AI being out. */
export function InlineError({ kind, onAction, children }: { kind: InlineErrorKind; onAction?: () => void; children?: ReactNode }) {
  const text = KINDS[kind];
  return (
    <div className={styles.card} role="alert">
      <Icon name="warning" />
      <div className={styles.text}>
        <strong>{text.title}</strong>
        <span>{children ?? text.detail}</span>
      </div>
      <Button onClick={onAction}>{text.action}</Button>
    </div>
  );
}
