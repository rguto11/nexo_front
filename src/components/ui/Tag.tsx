import type { ReactNode } from "react";

import styles from "./Tag.module.css";

/** A small label such as "em breve" or "simulado". */
export function Tag({ children, tone = "neutral", className }: { children: ReactNode; tone?: "neutral" | "warn"; className?: string }) {
  const classes = [styles.tag, tone === "warn" ? styles.warn : "", className ?? ""].filter(Boolean).join(" ");
  return <span className={classes}>{children}</span>;
}
