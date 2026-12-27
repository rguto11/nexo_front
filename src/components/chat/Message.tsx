import type { ReactNode } from "react";

import { Icon } from "@/components/ui/Icon";
import styles from "./Message.module.css";

/**
 * One message of the conversation.
 * - `user`: the person, to the right, in the primary color.
 * - `ai`: NEXO, to the left, with the lilac avatar (lilac = the AI wrote it).
 * A message can hold text, or a card (question, result) as its children.
 */
export function Message({ from, children }: { from: "user" | "ai"; children: ReactNode }) {
  if (from === "user") {
    return (
      <div className={`${styles.row} ${styles.user}`} role="group" aria-label="Você">
        <div className={styles.userBubble}>{children}</div>
      </div>
    );
  }
  return (
    <div className={styles.row} role="group" aria-label="NEXO">
      <span className={styles.avatar} aria-hidden="true">
        <Icon name="sparkle" />
      </span>
      <div className={styles.aiBody}>{children}</div>
    </div>
  );
}

/** The plain text bubble of an AI message. Cards go straight inside `Message`, with no bubble. */
export function Bubble({ children }: { children: ReactNode }) {
  return <p className={styles.bubble}>{children}</p>;
}
