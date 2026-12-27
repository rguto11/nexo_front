import { BRAND } from "./colors";
import { MARK } from "./LogoMark";

/**
 * The app icon: the mark in white on the brand blue, in a rounded square. It is the
 * version for the browser tab (favicon), the home screen and anywhere a square is needed.
 * The blue background keeps it readable on light and dark tabs.
 *
 * It mirrors `src/app/icon.svg` (the file the browser really loads): a heavier line
 * than the logo (11 instead of 8) and no gradient, so it stays clear at 16 px.
 */
export function AppIcon({ size = 64 }: { size?: number }) {
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} role="img" aria-label="NEXO" focusable="false">
      <rect width="64" height="64" rx="14" fill={BRAND.blue} />
      <g transform="translate(32 32) scale(0.78) translate(-32 -32)">
        <path d={MARK.path} fill="none" stroke="#fff" strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={MARK.start.x} cy={MARK.start.y} r={9.5} fill="#fff" />
        <circle cx={MARK.end.x} cy={MARK.end.y} r={9.5} fill={BRAND.aqua} />
      </g>
    </svg>
  );
}
