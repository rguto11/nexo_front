import styles from "./Login.module.css";

/** The NEXO mark and name, as drawn in the approved poc-v2. */
export function Brand() {
  return (
    <span className={styles.brand}>
      <svg className={styles.logoMark} viewBox="0 0 32 32" aria-hidden="true">
        <rect width="32" height="32" rx="9" fill="#0058be" />
        <path d="M9.5 23V9.5L22.5 22.5V9" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span>NEXO</span>
    </span>
  );
}
