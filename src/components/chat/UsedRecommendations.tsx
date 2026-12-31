import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import styles from "./UsedRecommendations.module.css";

export type UsedRecommendationsProps = {
  /** What was used, one text per decision, exactly as the API wrote them. */
  labels: string[];
  /** A call is on its way: "Mudar" is off until it answers. */
  busy?: boolean;
  onChange?: () => void;
};

/** "Usei: …", after the person took all the recommendations at once, with a way to change any of them. */
export function UsedRecommendations({ labels, busy = false, onChange }: UsedRecommendationsProps) {
  if (labels.length === 0) return null;
  return (
    <div className={styles.row}>
      <Icon name="check" />
      <p className={styles.text}>Usei: {labels.join("; ")}.</p>
      <Button variant="ghost" onClick={onChange} disabled={busy}>
        <Icon name="edit" />
        Mudar
      </Button>
    </div>
  );
}
