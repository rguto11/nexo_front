/**
 * NEXO brand colors. The blue is the app's primary color (`--nx-primary` in the
 * approved poc-v2); the aqua and the lavender come from the identity sheet.
 *
 * The logo uses fixed colors on purpose: a logo must look the same wherever it
 * goes. For the one place that must follow the theme, use the "mono" tone
 * (it takes the text color) or the "auto" tone (it swaps by theme).
 */
export const BRAND = {
  blue: "#0058be",
  /** The same blue, lifted for dark backgrounds (`--nx-primary` in the dark theme). */
  blueOnDark: "#a8c5ff",
  aqua: "#6fd3cf",
  /** The aqua deepened so the end of the mark has 3:1 against a white page (WCAG 1.4.11). Used on light backgrounds. */
  aquaOnLight: "#14948f",
  lavender: "#c9b8f0",
  graphite: "#1f2937",
  /** Wordmark on dark backgrounds. */
  paper: "#f1f4f8",
  night: "#0f1318",
} as const;
