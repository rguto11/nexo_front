import { useId, type ComponentProps } from "react";

import styles from "./TextField.module.css";

export type TextFieldProps = Omit<ComponentProps<"input">, "id"> & {
  /** The visible label. It is tied to the input, so a screen reader announces it. */
  label: string;
  /** A short help text under the field. */
  hint?: string;
  /** An error message under the field. It also marks the field as invalid. */
  error?: string;
  /** Marks the field as invalid without a message of its own (the message is shown elsewhere). */
  invalid?: boolean;
  /** `code` is the big, spaced, monospaced look for one-time codes. */
  variant?: "default" | "code";
};

/** A labeled text input. Used by every form of the app (login now, more later). */
export function TextField({ label, hint, error, invalid = false, variant = "default", className, ...input }: TextFieldProps) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const isInvalid = invalid || Boolean(error);
  const classes = [styles.input, variant === "code" ? styles.code : "", className ?? ""].filter(Boolean).join(" ");

  return (
    <div className={styles.field}>
      <label className={styles.label} htmlFor={id}>
        {label}
      </label>
      <input
        id={id}
        className={classes}
        aria-invalid={isInvalid || undefined}
        aria-describedby={error ? errorId : hint ? hintId : undefined}
        {...input}
      />
      {error ? (
        <p id={errorId} className={styles.error}>
          {error}
        </p>
      ) : hint ? (
        <p id={hintId} className={styles.hint}>
          {hint}
        </p>
      ) : null}
    </div>
  );
}
