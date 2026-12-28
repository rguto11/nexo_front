import { Icon } from "./Icon";
import styles from "./AiBadge.module.css";

/**
 * The "IA" seal. Lilac means "the AI wrote this" (an explanation, a suggestion);
 * teal means "the calculation produced this". Put the seal on anything the AI wrote,
 * so the reader always knows which is which.
 */
export function AiBadge({ label = "IA" }: { label?: string }) {
  return (
    <span className={styles.badge}>
      <Icon name="sparkle" />
      {label}
    </span>
  );
}
