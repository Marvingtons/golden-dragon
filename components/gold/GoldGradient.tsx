type GoldGradientProps = {
  id: string;
  /** Run the gradient top to bottom instead of left to right. */
  vertical?: boolean;
  /** Run it from the top left corner to the bottom right. */
  diagonal?: boolean;
  /** Where the mid gold sits along the gradient. */
  mid?: number;
};

/** The three sampled golds as an SVG gradient: highlight, mid, shadow. */
export function GoldGradient({ id, vertical = false, diagonal = false, mid = 0.5 }: GoldGradientProps) {
  return (
    <linearGradient id={id} x1="0" y1="0" x2={vertical ? "0" : "1"} y2={vertical || diagonal ? "1" : "0"}>
      <stop offset="0" style={{ stopColor: "var(--gold-hi)" }} />
      <stop offset={mid} style={{ stopColor: "var(--gold)" }} />
      <stop offset="1" style={{ stopColor: "var(--gold-lo)" }} />
    </linearGradient>
  );
}
