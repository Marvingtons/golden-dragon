type GoldGradientProps = {
  id: string;
  /** Run the gradient top to bottom instead of left to right. */
  vertical?: boolean;
};

/** The three sampled golds as an SVG gradient: highlight, mid, shadow. */
export function GoldGradient({ id, vertical = false }: GoldGradientProps) {
  return (
    <linearGradient id={id} x1="0" y1="0" x2={vertical ? "0" : "1"} y2={vertical ? "1" : "0"}>
      <stop offset="0" style={{ stopColor: "var(--gold-hi)" }} />
      <stop offset="0.5" style={{ stopColor: "var(--gold)" }} />
      <stop offset="1" style={{ stopColor: "var(--gold-lo)" }} />
    </linearGradient>
  );
}
