import { useId, type CSSProperties, type ReactNode } from "react";

import styles from "./BrandBackground.module.css";

type BrandBackgroundProps = {
  /** `auto` follows the app theme (`<html data-theme>`); `light` and `dark` force one. */
  theme?: "auto" | "light" | "dark";
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
};

/**
 * The NEXO atmosphere: a soft watercolor-like wash of aqua and lavender over a
 * calm base, in a light and a dark version.
 *
 * It is only for "entry" screens (login, the empty chat). Never put it behind
 * charts or tables: text and data always sit on a plain, high-contrast surface.
 * Built with CSS gradients plus a generated texture, so there is no image file
 * (and no image license) involved.
 */
export function BrandBackground({ theme = "auto", children, className, style }: BrandBackgroundProps) {
  const filterId = useId();
  const classes = [styles.root, styles[theme], className ?? ""].filter(Boolean).join(" ");
  return (
    <div className={classes} style={style}>
      <svg className={styles.texture} aria-hidden="true" focusable="false">
        <filter id={filterId} x="0" y="0" width="100%" height="100%">
          {/* Cloudy noise, turned into white clouds whose opacity follows the noise. */}
          <feTurbulence type="fractalNoise" baseFrequency="0.007 0.012" numOctaves="4" seed="11" />
          <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1.5 -0.45" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#${filterId})`} />
      </svg>
      <div className={styles.content}>{children}</div>
    </div>
  );
}
