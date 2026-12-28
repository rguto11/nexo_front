import styles from "./Chips.module.css";

/** Suggested next questions, as pills under a message. Clicking one sends it as the question. */
export function Chips({ items, onPick }: { items: string[]; onPick?: (item: string) => void }) {
  return (
    <ul className={styles.list} aria-label="Sugestões">
      {items.map((item) => (
        <li key={item}>
          <button type="button" className={styles.chip} onClick={() => onPick?.(item)}>
            {item}
          </button>
        </li>
      ))}
    </ul>
  );
}
