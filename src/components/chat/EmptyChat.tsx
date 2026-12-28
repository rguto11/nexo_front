import { Logo } from "@/components/brand/Logo";
import { DropZone, type DropZoneProps } from "./DropZone";
import styles from "./EmptyChat.module.css";

/** The chat before any file: the mark, one question and the drop area. The brand background goes behind it. */
export function EmptyChat({ onFile, status }: DropZoneProps) {
  return (
    <div className={styles.empty}>
      <Logo layout="mark" tone="auto" height={56} />
      <h1 className={styles.title}>Vamos olhar seus dados?</h1>
      <DropZone onFile={onFile} status={status} />
    </div>
  );
}
