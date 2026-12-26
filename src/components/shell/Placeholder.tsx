import styles from "./Placeholder.module.css";

/** Stands in for the main area until the chat (and, later, the admin screens) exist. */
export function Placeholder({ area }: { area: "app" | "admin" }) {
  return (
    <div className={styles.placeholder}>
      <span>{area === "admin" ? "A área de administração será montada aqui" : "O chat será montado aqui"}</span>
    </div>
  );
}
