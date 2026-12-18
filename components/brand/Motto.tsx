import { HeroUnderline } from "@/components/gold/HeroUnderline";
import { brandMotto } from "@/content/site";

type MottoProps = {
  /** `lg`: the hero's h1, on two lines, split for its entrance. `md`: sections. `sm`: the footer. */
  size: "lg" | "md" | "sm";
  className?: string;
  /** `lg` only: a mouse entering the highlighted word (the hero replays its letters). */
  onHighlightEnter?: () => void;
};

// The hero's size is capped by the screen's height too, so its copy fits short windows. Its
// subtitle is 1.5x the hero paragraph (17px).
const sizes = {
  lg: { line: "text-[clamp(46px,13vw,84px)] tracking-[-.045em] md:text-[clamp(44px,min(8.2vw,15vh),150px)]", support: "text-[25.5px]" },
  md: { line: "text-[clamp(34px,4.6vw,72px)] tracking-[-.04em]", support: "text-[22px]" },
  sm: { line: "text-[30px] tracking-[-.035em]", support: "text-[17px]" },
} as const;

const lead = brandMotto.line.slice(0, -brandMotto.highlight.length).trim();

/**
 * The hero's line: the plain words in masks, the highlighted word in letters. The split is in the
 * server markup, so the heading has its final size from the first paint. The h1's aria-label
 * carries the whole line.
 */
function SplitLine({ onHighlightEnter }: Pick<MottoProps, "onHighlightEnter">) {
  return (
    <>
      <span aria-hidden="true" className="block">
        {lead.split(" ").map((word, i) => (
          <span key={word}>
            {i > 0 && " "}
            <span className="-mb-[.1em] inline-block overflow-hidden pb-[.1em] align-top">
              <span data-word className="inline-block">
                {word}
              </span>
            </span>
          </span>
        ))}{" "}
      </span>
      <span
        aria-hidden="true"
        data-underline-word
        onPointerEnter={(e) => e.pointerType === "mouse" && onHighlightEnter?.()}
        className="-mb-[.1em] inline-block pb-[.1em] align-top"
      >
        {[...brandMotto.highlight].map((ch, i) => (
          <span key={i} data-letter className="inline-block">
            {ch}
          </span>
        ))}
      </span>
    </>
  );
}

/**
 * The motto lockup, the only place it is set: "Raise a dragon." in the display face with the gold
 * brush stroke under "dragon.", and the subtitle beneath, as its second line. The hero
 * animates its parts through data-word, data-letter, data-underline-path and data-motto-support;
 * without that it is simply there.
 */
export function Motto({ size, className = "", onHighlightEnter }: MottoProps) {
  const s = sizes[size];
  const line = `relative pb-[.5em] font-display font-medium leading-[.95] ${s.line}`;
  return (
    <div className={className}>
      {size === "lg" ? (
        <h1 aria-label={brandMotto.line} className={line}>
          <SplitLine onHighlightEnter={onHighlightEnter} />
          {/* Outside the word masks, so the stroke can sit below the descenders. */}
          <HeroUnderline stroke={1} />
        </h1>
      ) : (
        <p className={line}>
          {lead}{" "}
          <span data-underline-word className="inline-block">
            {brandMotto.highlight}
          </span>
          <HeroUnderline stroke={1} />
        </p>
      )}
      <p data-motto-support className={`max-w-[22ch] font-display font-medium leading-[1.2] tracking-[-.01em] text-white ${s.support}`}>
        {brandMotto.support}
      </p>
    </div>
  );
}
