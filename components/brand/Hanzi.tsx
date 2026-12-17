import { useId } from "react";
import data from "@/content/hanzi.json";
import { gsap } from "@/lib/motion";

/**
 * Chinese characters from hanzi-writer-data (content/hanzi.json): stroke outlines and their
 * medians, in a 1024 box with y up and the baseline at 900. Only the characters the site uses are
 * kept: 自 信 律 强 武.
 */
type Char = { strokes: string[]; medians: number[][][] };
const CHARS = data.chars as Record<string, Char>;
/** hanzi-writer's own transform: flip y about the baseline. */
const FLIP = "translate(0,900) scale(1,-1)";
/** The writing line's width: wide enough to cover any stroke outline it is clipped to. */
const PEN = 210;

const glyph = (c: string): Char => {
  const g = CHARS[c];
  if (!g) throw new Error(`No stroke data for ${c}: add it to content/hanzi.json`);
  return g;
};

/** The median's length, for the dash: deterministic, so server and client agree. */
const lengthOf = (pts: number[][]) =>
  Math.round(pts.reduce((sum, p, i) => (i ? sum + Math.hypot(p[0]! - pts[i - 1]![0]!, p[1]! - pts[i - 1]![1]!) : 0), 0));

/** One character, filled: for seals. */
export function HanziFill({ char, className = "" }: { char: string; className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 1024 1024" className={className} fill="currentColor">
      <g transform={FLIP}>
        {glyph(char).strokes.map((d, i) => (
          <path key={i} d={d} />
        ))}
      </g>
    </svg>
  );
}

/**
 * One character, written stroke by stroke. Each stroke outline is a clip path over a wide
 * round-capped line along its median; drawing the line (stroke-dashoffset from its length to 0)
 * paints the stroke in its own direction. At rest every stroke is drawn, so without motion the
 * character is simply there. Animate with `writeStrokes`.
 */
export function HanziWrite({ char, className = "" }: { char: string; className?: string }) {
  const id = useId().replace(/:/g, "");
  const g = glyph(char);
  return (
    <svg aria-hidden="true" viewBox="0 0 1024 1024" className={className}>
      <defs>
        {g.strokes.map((d, i) => (
          <clipPath key={i} id={`hz-${id}-${i}`}>
            <path d={d} />
          </clipPath>
        ))}
      </defs>
      <g transform={FLIP}>
        {g.medians.map((pts, i) => {
          const len = lengthOf(pts);
          return (
            <path
              key={i}
              data-hz-stroke
              data-len={len}
              clipPath={`url(#hz-${id}-${i})`}
              d={`M${pts.map((p) => `${p[0]} ${p[1]}`).join(" L")}`}
              fill="none"
              stroke="currentColor"
              strokeWidth={PEN}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray={`${len} ${len + PEN * 2}`}
              strokeDashoffset={0}
            />
          );
        })}
      </g>
    </svg>
  );
}

/** Hides every stroke inside `root` until it is written. Call before `writeStrokes`. */
export function hideStrokes(root: Element) {
  root.querySelectorAll<SVGPathElement>("[data-hz-stroke]").forEach((p) => {
    gsap.set(p, { strokeDashoffset: Number(p.dataset.len), opacity: 0 });
  });
}

/**
 * A timeline writing every character inside `root` in document order, stroke by stroke, each
 * stroke timed by its length. Strokes stay invisible until their turn (a round cap at the start of
 * an undrawn line would otherwise show as a dot).
 */
export function writeStrokes(root: Element, { speed = 2600, gap = 0.06, charGap = 0.18 } = {}) {
  const tl = gsap.timeline();
  root.querySelectorAll("svg").forEach((svg) => {
    const strokes = svg.querySelectorAll<SVGPathElement>("[data-hz-stroke]");
    if (!strokes.length) return;
    strokes.forEach((p) => {
      const len = Number(p.dataset.len);
      tl.set(p, { opacity: 1 }).to(p, { strokeDashoffset: 0, duration: Math.max(0.16, len / speed), ease: "power1.inOut", autoRound: false });
      tl.to({}, { duration: gap });
    });
    tl.to({}, { duration: charGap });
  });
  return tl;
}
