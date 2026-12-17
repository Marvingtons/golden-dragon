import { LINE1, LINE2, LINE3, MARK } from "@/components/brand/paths";

const tones = { white: "text-white", navy: "text-navy" };

type LogoProps = {
  /** "full": mark and the three text lines. Use only where it shows at least 150px wide; below
   *  that the text lines are unreadable, so use "mark". */
  variant: "full" | "mark";
  tone: keyof typeof tones;
  /** Size it with a width or a height, never both: the aspect ratio is fixed. */
  className?: string;
};

/**
 * The HWGD Academy logo, inline, so its parts can be animated (the preloader uses the
 * data-part and data-line hooks). White or navy only. Leave clear space around it equal to the
 * height of the H.
 */
export function Logo({ variant, tone, className = "" }: LogoProps) {
  const full = variant === "full";
  return (
    <svg
      role="img"
      aria-label="HWGD Academy"
      xmlns="http://www.w3.org/2000/svg"
      viewBox={full ? "0 0 512 168" : "30 39 246 91"}
      fill="currentColor"
      className={`block ${tones[tone]} ${className}`}
    >
      <g fillRule="evenodd">
        {MARK.map((d, i) => (
          <path key={i} data-part={i} d={d} />
        ))}
      </g>
      {full &&
        [LINE1, LINE2, LINE3].map((line, n) => (
          <g key={n} data-line={n + 1}>
            {line.map((d, i) => (
              <path key={i} d={d} />
            ))}
          </g>
        ))}
    </svg>
  );
}
