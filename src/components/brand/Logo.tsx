import { useId } from "react";

import { AutoTone } from "./AutoTone";
import { BRAND } from "./colors";
import type { LogoTone } from "./LogoMark";
import { LogoMark, MarkShapes } from "./LogoMark";
import { WordmarkShapes } from "./Wordmark";

/**
 * - `horizontal`: mark and word side by side (login, open left menu, landing).
 * - `stacked`: mark above the word (square spaces).
 * - `mark`: the mark alone (collapsed menu, small spaces).
 */
export type LogoLayout = "horizontal" | "stacked" | "mark";

// Proportions of the two compositions (see the viewBox of each one below).
const HORIZONTAL = { width: 204, height: 64 } as const;
const STACKED = { width: 142, height: 122 } as const;

type LogoProps = {
  layout?: LogoLayout;
  tone?: LogoTone;
  /** Height in px for `horizontal` and `mark`; for `stacked`, also the height. */
  height?: number;
};

const WORD_COLOR = { color: BRAND.graphite, "on-dark": BRAND.paper, mono: "currentColor" } as const;

/** The NEXO logo: the mark, with or without the word. */
export function Logo({ layout = "horizontal", tone = "color", height = 40 }: LogoProps) {
  const gradientId = useId();

  if (tone === "auto") {
    return (
      <AutoTone
        light={<Logo layout={layout} tone="color" height={height} />}
        dark={<Logo layout={layout} tone="on-dark" height={height} />}
      />
    );
  }
  if (layout === "mark") return <LogoMark tone={tone} size={height} />;

  const box = layout === "horizontal" ? HORIZONTAL : STACKED;
  const wordProps = { color: WORD_COLOR[tone] };

  return (
    <svg
      viewBox={`0 0 ${box.width} ${box.height}`}
      width={(height * box.width) / box.height}
      height={height}
      role="img"
      aria-label="NEXO"
      focusable="false"
    >
      {layout === "horizontal" ? (
        <>
          <MarkShapes tone={tone} gradientId={gradientId} />
          <g transform="translate(78 13) scale(0.8)" style={wordProps}>
            <WordmarkShapes />
          </g>
        </>
      ) : (
        <>
          <g transform="translate(39 0)">
            <MarkShapes tone={tone} gradientId={gradientId} />
          </g>
          <g transform="translate(0.35 78) scale(0.9)" style={wordProps}>
            <WordmarkShapes />
          </g>
        </>
      )}
    </svg>
  );
}
