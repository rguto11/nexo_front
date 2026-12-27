import type { ReactNode } from "react";

import { AiBadge } from "@/components/ui/AiBadge";
import { Icon } from "@/components/ui/Icon";
import styles from "./Explanation.module.css";

/**
 * The AI's explanation of a result, in plain words. It is lilac with the "IA" seal so it is never
 * mistaken for the numbers, which the calculation produced (teal).
 */
export function Explanation({ title = "Em palavras simples", children }: { title?: string; children: ReactNode }) {
  return (
    <aside className={styles.card} aria-label={`${title} (escrito pela IA)`}>
      <header className={styles.head}>
        <Icon name="sparkle" />
        <strong>{title}</strong>
        <AiBadge />
      </header>
      <div className={styles.text}>{children}</div>
    </aside>
  );
}
