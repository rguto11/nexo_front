import type { ReactNode } from "react";

import { BrandBackground } from "@/components/brand/BrandBackground";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import styles from "./AuthScreen.module.css";

/**
 * The page around an access card: the card centered on the brand background, and a
 * theme button in the corner (before login there is no menu with the settings).
 */
export function AuthScreen({ children }: { children: ReactNode }) {
  return (
    <BrandBackground className={styles.screen}>
      <main className={styles.center}>
        <ThemeToggle className={styles.theme} />
        {children}
      </main>
    </BrandBackground>
  );
}
