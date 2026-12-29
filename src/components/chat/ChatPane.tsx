import type { ReactNode } from "react";

import { BrandBackground } from "@/components/brand/BrandBackground";
import styles from "./ChatPane.module.css";

/**
 * The main area of the product: the messages scroll, the message field stays at the bottom.
 * `children` are the messages (or the empty chat); `composer` is the `Composer`.
 * `atmosphere` puts the brand background behind it, for the empty chat only: never behind results.
 * `overlay` covers the whole pane (the "Pode soltar" layer while a file is dragged over the page).
 */
export function ChatPane({
  children,
  composer,
  atmosphere = false,
  overlay,
}: {
  children: ReactNode;
  composer: ReactNode;
  atmosphere?: boolean;
  overlay?: ReactNode;
}) {
  return (
    <div className={styles.pane}>
      {atmosphere ? <BrandBackground style={{ position: "absolute", inset: 0 }} /> : null}
      <div className={styles.scroll}>
        <div className={styles.thread}>{children}</div>
      </div>
      <div className={styles.foot}>
        <div className={styles.footInner}>{composer}</div>
      </div>
      {overlay}
    </div>
  );
}
