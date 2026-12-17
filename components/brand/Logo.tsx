import type { CSSProperties } from "react";
import { LINE1, LINE2, LINE3, MARK } from "@/components/brand/logo-paths";

const tones = { white: "text-white", navy: "text-navy" };

const views = {
  full: { box: "0 0 512 168", ratio: "512 / 168" },
  mark: { box: "30 39 246 91", ratio: "246 / 91" },
  /** The cap alone, cropped tight: the clock's hand. */
  cap: { box: "32 41 75 56", ratio: "75 / 56" },
};

type LogoProps = {
  /** "full": mark and the three text lines. Use only where it shows at least 150px wide; below
   *  that the text lines are unreadable, so use "mark". */
  variant: keyof typeof views;
  /** Sets the text colour; leave it out to inherit currentColor. */
  tone?: keyof typeof tones;
  /** Size it with a width or a height, never both: the aspect ratio is fixed. */
  className?: string;
  /** Hide it from assistive tech when a visible or aria label already names it. */
  decorative?: boolean;
  style?: CSSProperties;
};

/**
 * The HWGD Academy logo, inline, so its parts can be animated. Every part keeps the class it has
 * in the brand SVGs: the mark is g.mark with paths .m.m0 (cap) to .m.m5 (D), the text lines are
 * g.line1 to g.line3 with one path.l per glyph. (Classes, not the files' ids: the logo appears
 * several times on a page.) Geometry comes only from logo-paths.ts. White or navy only. Leave clear
 * space around it equal to the height of the H.
 */
export function Logo({ variant, tone, className = "", decorative = false, style }: LogoProps) {
  const { box, ratio } = views[variant];
  const label = decorative ? { "aria-hidden": true } : { role: "img", "aria-label": "HWGD Academy" };
  const parts = variant === "cap" ? [0] : [0, 1, 2, 3, 4, 5];
  return (
    <svg
      {...label}
      xmlns="http://www.w3.org/2000/svg"
      viewBox={box}
      fill="currentColor"
      className={`block ${tone ? tones[tone] : ""} ${className}`}
      style={{ aspectRatio: ratio, ...style }}
    >
      <g className="mark" fillRule="evenodd">
        {parts.map((i) => (
          <path key={i} className={`m m${i}`} d={MARK[i]} />
        ))}
      </g>
      {variant === "full" &&
        [LINE1, LINE2, LINE3].map((line, n) => (
          <g key={n} className={`line${n + 1}`}>
            {line.map((d, i) => (
              <path key={i} className="l" d={d} />
            ))}
          </g>
        ))}
    </svg>
  );
}
