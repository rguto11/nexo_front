import type { ReactNode } from "react";

import styles from "./Banner.module.css";

/** An inline message. `error` is announced right away to screen readers. */
export function Banner({ tone = "error", children }: { tone?: "error" | "info"; children: ReactNode }) {
  return (
    <p className={`${styles.banner} ${tone === "error" ? styles.error : styles.info}`} role={tone === "error" ? "alert" : "status"}>
      {children}
    </p>
  );
}
