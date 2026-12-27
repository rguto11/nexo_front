import { useId, type ReactNode } from "react";

import { Logo } from "@/components/brand/Logo";
import { Tag } from "@/components/ui/Tag";
import styles from "./AuthCard.module.css";

export type AuthCardProps = {
  /** The logo at the top. Defaults to the NEXO logo, which follows the theme. */
  brand?: ReactNode;
  /** A small label next to the logo, such as "desenvolvimento". */
  tag?: { label: string; tone?: "neutral" | "warn" };
  title: string;
  /** Optional line under the title. Keep it to what the person needs to act. */
  description?: ReactNode;
  /** The form: fields, a message and the buttons. */
  children: ReactNode;
};

/**
 * The card every access screen shares (login, e-mail and password, code):
 * logo on top, a title, then the form.
 */
export function AuthCard({ brand, tag, title, description, children }: AuthCardProps) {
  const titleId = useId();
  return (
    <div className={styles.card} role="dialog" aria-modal="false" aria-labelledby={titleId}>
      <div className={styles.brandRow}>
        {brand ?? <Logo layout="horizontal" tone="auto" height={34} />}
        {tag ? (
          <Tag tone={tag.tone ?? "neutral"} className={styles.tag}>
            {tag.label}
          </Tag>
        ) : null}
      </div>
      <h1 id={titleId} className={styles.title}>
        {title}
      </h1>
      {description ? <p className={styles.description}>{description}</p> : null}
      {children}
    </div>
  );
}

/** The buttons of a form, stacked with the same spacing everywhere. */
export function AuthActions({ children }: { children: ReactNode }) {
  return <div className={styles.actions}>{children}</div>;
}

/** A row for small links under a field, aligned to the right (for example "Esqueci minha senha"). */
export function AuthLinks({ children }: { children: ReactNode }) {
  return <div className={styles.links}>{children}</div>;
}
