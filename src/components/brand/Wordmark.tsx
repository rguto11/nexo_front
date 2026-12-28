import { AutoTone } from "./AutoTone";
import { BRAND } from "./colors";

/**
 * The word "NEXO", drawn with strokes (not a font), so the letters have the same
 * rounded line as the mark. The "X" is two crossing lines, one of them with a small
 * gap where they cross: "lines that meet" is the idea behind the name.
 *
 * Grid: letters are 40 tall (centerline y = 4 to 44) with an 8 wide stroke (the same weight as the mark),
 * so the whole word fits in a 157 x 48 box.
 */
export const WORDMARK_SIZE = { width: 157, height: 48 } as const;

const STROKE = 8;
// Where the second line of the X stops short of the first one (half the gap, in px along the line).
const X_GAP = 10;

/** The letters. They go inside an <svg> with `viewBox="0 0 157 48"`, drawn in the current stroke color. */
export function WordmarkShapes() {
  // The X crosses at (18, 24). Its second line runs from (32, 4) to (4, 44) with unit
  // direction (-0.574, 0.820). It is cut X_GAP before and X_GAP after the crossing point.
  const ux = -0.574;
  const uy = 0.82;
  const cx = 18;
  const cy = 24;
  const firstPartEnd = { x: cx - ux * X_GAP, y: cy - uy * X_GAP };
  const secondPartStart = { x: cx + ux * X_GAP, y: cy + uy * X_GAP };
  return (
    <g fill="none" stroke="currentColor" strokeWidth={STROKE} strokeLinecap="round" strokeLinejoin="round">
      {/* N */}
      <path d="M4 44 V4 L30 44 V4" />
      {/* E */}
      <g transform="translate(41 0)">
        <path d="M24 4 H4 V44 H24 M4 24 H20" />
      </g>
      {/* X */}
      <g transform="translate(76 0)">
        <path d="M4 4 L32 44" />
        <path d={`M32 4 L${firstPartEnd.x.toFixed(2)} ${firstPartEnd.y.toFixed(2)}`} />
        <path d={`M${secondPartStart.x.toFixed(2)} ${secondPartStart.y.toFixed(2)} L4 44`} />
      </g>
      {/* O */}
      <ellipse cx="138" cy="24" rx="15" ry="20" />
    </g>
  );
}

type WordmarkProps = {
  tone?: "color" | "on-dark" | "mono" | "auto";
  /** Height in px; the width follows the proportion. */
  height?: number;
};

const COLOR_BY_TONE = { color: BRAND.graphite, "on-dark": BRAND.paper, mono: "currentColor" } as const;

export function Wordmark({ tone = "color", height = 32 }: WordmarkProps) {
  if (tone === "auto") {
    return <AutoTone light={<Wordmark tone="color" height={height} />} dark={<Wordmark tone="on-dark" height={height} />} />;
  }
  return (
    <svg
      viewBox={`0 0 ${WORDMARK_SIZE.width} ${WORDMARK_SIZE.height}`}
      width={(height * WORDMARK_SIZE.width) / WORDMARK_SIZE.height}
      height={height}
      role="img"
      aria-label="NEXO"
      focusable="false"
      style={{ color: COLOR_BY_TONE[tone] }}
    >
      <WordmarkShapes />
    </svg>
  );
}
