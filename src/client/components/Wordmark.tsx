import { cn } from "cn";
import wordmarkBlackUrl from "@/client/assets/openseo-wordmark-black.png";
import wordmarkWhiteUrl from "@/client/assets/openseo-wordmark-white.png";

export const WORDMARK_SRC = {
  black: wordmarkBlackUrl,
  white: wordmarkWhiteUrl,
} as const;

/**
 * `<link rel="preload">` entries for routes that display the wordmark. The
 * wordmark is live text in the display face, so the font is what to preload.
 */
export const wordmarkPreloadLinks = [
  {
    rel: "preload",
    as: "font",
    type: "font/woff2",
    href: "/fonts/bricolage-grotesque-latin.woff2",
    crossOrigin: "anonymous" as const,
  },
];

/**
 * The Ranksmith mark: four rising bars struck from one block, the last one
 * hot. It reads as a bar chart and as a stack of ingots on an anvil.
 */
export function BrandMark({
  className,
  title,
}: {
  className?: string;
  title?: string;
}) {
  return (
    <svg
      viewBox="0 0 32 32"
      className={cn("o-mark", className)}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      <rect x="2" y="17" width="5" height="11" rx="1" fill="currentColor" />
      <rect x="9.5" y="12" width="5" height="16" rx="1" fill="currentColor" />
      <rect x="17" y="7" width="5" height="21" rx="1" fill="currentColor" />
      <rect
        x="24.5"
        y="2"
        width="5"
        height="26"
        rx="1"
        fill="var(--o-accent)"
      />
    </svg>
  );
}

/**
 * The Ranksmith lockup: the mark and the name set in the display face. Live
 * text, so it follows the theme through `currentColor` with nothing to swap.
 */
export function Wordmark({
  className,
  alt = "Ranksmith",
}: {
  className?: string;
  alt?: string;
}) {
  return (
    <span className={cn("o-wordmark", className)} role="img" aria-label={alt}>
      <BrandMark />
      <span className="o-wordtext" aria-hidden>
        Ranksmith
      </span>
    </span>
  );
}
