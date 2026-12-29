import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import styles from "./ReplaceSourceCard.module.css";

export type ReplaceSourceCardProps = {
  /** The file the person just dropped. */
  fileName: string;
  onReplace?: () => void;
  onCancel?: () => void;
};

/**
 * Asked when a file is dropped on a conversation that already has one. A conversation reads one source,
 * so the answer is a plain yes or no: replace it, or keep the one in use.
 */
export function ReplaceSourceCard({ fileName, onReplace, onCancel }: ReplaceSourceCardProps) {
  return (
    <div className={styles.card} role="group" aria-label="Trocar a fonte desta conversa?">
      <div className={styles.legend}>
        <Icon name="info" />
        <span>
          <strong>Trocar a fonte desta conversa?</strong>
          <span className={styles.file}>{fileName}</span>
        </span>
      </div>
      <div className={styles.actions}>
        <Button variant="primary" onClick={onReplace}>
          Trocar
        </Button>
        <Button onClick={onCancel}>Cancelar</Button>
      </div>
    </div>
  );
}
