import type { ComponentProps } from "react";

import styles from "./Button.module.css";

type Variant = "default" | "primary" | "ghost";

type ButtonProps = ComponentProps<"button"> & {
  variant?: Variant;
  /** Stretch to the full width of the container (used in forms). */
  block?: boolean;
};

export function Button({ variant = "default", block = false, className, type = "button", ...rest }: ButtonProps) {
  const classes = [styles.btn, styles[variant], block ? styles.block : "", className ?? ""]
    .filter(Boolean)
    .join(" ");
  return <button type={type} className={classes} {...rest} />;
}

type IconButtonProps = ComponentProps<"button"> & {
  /** Required: an icon-only button has no text for a screen reader. */
  "aria-label": string;
};

/** A round, icon-only button. */
export function IconButton({ className, type = "button", ...rest }: IconButtonProps) {
  return <button type={type} className={className ? `${styles.iconBtn} ${className}` : styles.iconBtn} {...rest} />;
}
