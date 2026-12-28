import type { ReactNode } from "react";

import styles from "./AutoTone.module.css";

/**
 * Renders both versions and lets CSS show the right one for the current theme
 * (`<html data-theme>`). That way the logo changes with the theme without
 * waiting for React, so there is no flash of the wrong version on load.
 */
export function AutoTone({ light, dark }: { light: ReactNode; dark: ReactNode }) {
  return (
    <span className={styles.wrap}>
      <span className={styles.light}>{light}</span>
      <span className={styles.dark}>{dark}</span>
    </span>
  );
}
