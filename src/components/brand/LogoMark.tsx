import { useId } from "react";

import { AutoTone } from "./AutoTone";
import { BRAND } from "./colors";

/**
 * - `color`: blue to aqua gradient, for light backgrounds.
 * - `on-dark`: light blue to aqua gradient, for dark backgrounds.
 * - `mono`: one color, the text color (`currentColor`). Use it for small sizes.
 * - `auto`: `color` in the light theme and `on-dark` in the dark theme.
 */
export type LogoTone = "color" | "on-dark" | "mono" | "auto";

/**
 * The mark: an "N" drawn as ONE zigzag line, like a line chart (up, down, up),
 * with a dot at each end for the data points. Built on a 64 x 64 grid.
 *
 * One thick stroke, with dots clearly wider than the stroke, so it still reads
 * at 16 px (the first version had two parallel strokes that merged when small).
 */
export const MARK = {
  path: "M10 52 L22 14 L42 50 L54 12",
  start: { x: 10, y: 52 },
  end: { x: 54, y: 12 },
  strokeWidth: 8,
  dotRadius: 7,
} as const;

/** The shapes of the mark. They go inside an <svg> with `viewBox="0 0 64 64"`. */
export function MarkShapes({ tone, gradientId }: { tone: Exclude<LogoTone, "auto">; gradientId: string }) {
  const paint = tone === "mono" ? "currentColor" : `url(#${gradientId})`;
  return (
    <>
      {tone === "mono" ? null : (
        <defs>
          {/* userSpaceOnUse: a gradient on a thin line has no useful bounding box. */}
          <linearGradient id={gradientId} gradientUnits="userSpaceOnUse" x1={MARK.start.x} y1={MARK.start.y} x2={MARK.end.x} y2={MARK.end.y}>
            <stop offset="0" stopColor={tone === "on-dark" ? BRAND.blueOnDark : BRAND.blue} />
            <stop offset="1" stopColor={tone === "on-dark" ? BRAND.aqua : BRAND.aquaOnLight} />
          </linearGradient>
        </defs>
      )}
      <path d={MARK.path} fill="none" stroke={paint} strokeWidth={MARK.strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={MARK.start.x} cy={MARK.start.y} r={MARK.dotRadius} fill={paint} />
      <circle cx={MARK.end.x} cy={MARK.end.y} r={MARK.dotRadius} fill={paint} />
    </>
  );
}

type LogoMarkProps = {
  tone?: LogoTone;
  /** Width and height in px. */
  size?: number;
  /** Set when the mark sits next to the word "NEXO" (or any text that already says it). */
  decorative?: boolean;
};

export function LogoMark({ tone = "color", size = 64, decorative = false }: LogoMarkProps) {
  const gradientId = useId();
  if (tone === "auto") {
    return (
      <AutoTone
        light={<LogoMark tone="color" size={size} decorative={decorative} />}
        dark={<LogoMark tone="on-dark" size={size} decorative={decorative} />}
      />
    );
  }
  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : "NEXO"}
      aria-hidden={decorative || undefined}
      focusable="false"
    >
      <MarkShapes tone={tone} gradientId={gradientId} />
    </svg>
  );
}
