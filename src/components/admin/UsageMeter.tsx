import styles from "./UsageMeter.module.css";

/** At or above this share of the quota the meter turns to a warning (and the overview says so in words). */
export const WARN_AT = 0.8;

export function usageLevel(used: number, limit: number): "ok" | "warn" | "full" {
  const share = used / limit;
  if (share >= 1) return "full";
  return share >= WARN_AT ? "warn" : "ok";
}

/** A bar of how much of a limit was used. The level changes the color and the label says it in words too. */
export function UsageMeter({ used, limit, label }: { used: number; limit: number; label: string }) {
  const level = usageLevel(used, limit);
  const percent = Math.min(100, Math.round((used / limit) * 100));
  return (
    <div
      className={`${styles.meter} ${styles[level]}`}
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={limit}
      aria-valuenow={Math.min(used, limit)}
      aria-valuetext={`${used.toLocaleString("pt-BR")} de ${limit.toLocaleString("pt-BR")} créditos, ${percent}%`}
    >
      <span className={styles.fill} style={{ width: `${percent}%` }} />
    </div>
  );
}
