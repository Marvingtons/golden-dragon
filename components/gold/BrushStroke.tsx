import { forwardRef, useId } from "react";
import { BRUSH_UNDERLINES } from "@/components/brand/brush";
import { GoldGradient } from "@/components/gold/GoldGradient";

/** The brush shapes' box. */
export const BRUSH_W = 600;
export const BRUSH_H = 48;

type BrushStrokeProps = {
  /** Which of the two brush shapes. */
  stroke: 1 | 2;
  /** Positions and sizes the SVG (600 by 48 box). */
  className?: string;
};

/**
 * A gold brush-stroke underline. The shape is filled, so it is painted on through a mask: one
 * thick straight line along the stroke (data-underline-path, pathLength 1) whose stroke-dashoffset
 * runs from 1 to 0. It rests at 0, fully painted, so without motion the stroke is simply there.
 * Tween the offset with autoRound: false, or GSAP rounds it to whole pixels and the stroke jumps
 * on in one step.
 */
export const BrushStroke = forwardRef<SVGSVGElement, BrushStrokeProps>(function BrushStroke(
  { stroke, className = "" },
  ref,
) {
  const id = useId().replace(/:/g, "");
  const gradient = `brush-g-${id}`;
  const mask = `brush-m-${id}`;
  return (
    <svg
      ref={ref}
      aria-hidden="true"
      focusable="false"
      viewBox={`0 0 ${BRUSH_W} ${BRUSH_H}`}
      className={`pointer-events-none overflow-visible ${className}`}
    >
      <defs>
        <GoldGradient id={gradient} mid={0.6} />
        {/* Wide enough to cover the flecks around the stroke. */}
        <mask id={mask} maskUnits="userSpaceOnUse" x="-20" y="-20" width={BRUSH_W + 60} height={BRUSH_H + 42}>
          <path
            data-underline-path
            d={`M-10,24 L${BRUSH_W + 40},24`}
            fill="none"
            stroke="#fff"
            strokeWidth="80"
            pathLength={1}
            strokeDasharray="1"
            strokeDashoffset={0}
          />
        </mask>
      </defs>
      <g fill={`url(#${gradient})`} mask={`url(#${mask})`}>
        <path d={BRUSH_UNDERLINES[stroke - 1]} />
      </g>
    </svg>
  );
});
