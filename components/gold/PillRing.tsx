"use client";

import { forwardRef, useEffect, useId, useImperativeHandle, useRef, useState } from "react";
import { GoldGradient } from "@/components/gold/GoldGradient";

/** Draws a PillRing's stroke (from its ref) to `p`, 0 to 1, without a re-render. */
export function drawPill(stroke: SVGRectElement | null, p: number) {
  if (!stroke) return;
  const v = Math.min(1, Math.max(0, p));
  stroke.style.strokeDashoffset = String(1 - v);
  stroke.style.opacity = v > 0.002 ? "1" : "0";
}

type PillRingProps = {
  /** How much of the outline is drawn, 0 to 1, clockwise from the top left. */
  progress?: number;
  /** Stroke width in px. */
  stroke?: number;
  /** A faint full outline behind the stroke, in the current text color. */
  track?: boolean;
  className?: string;
};

/**
 * The gold ring stretched to a pill or a stadium: for progress around a button or a wide mark,
 * where a circle would not fit. Drawn at the box's own pixel size, so the stroke never scales and
 * pathLength still holds. Decorative.
 */
export const PillRing = forwardRef<SVGRectElement, PillRingProps>(function PillRing(
  { progress = 0, stroke = 2, track = false, className = "" },
  ref,
) {
  const svg = useRef<SVGSVGElement>(null);
  const line = useRef<SVGRectElement>(null);
  const gradient = `pill-${useId().replace(/:/g, "")}`;
  const [box, setBox] = useState({ w: 0, h: 0 });
  // The stroke only mounts once the box is measured, so the handle is refreshed every render.
  useImperativeHandle(ref, () => line.current as SVGRectElement);

  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    const fit = () => setBox({ w: el.clientWidth, h: el.clientHeight });
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const inset = stroke / 2;
  const w = Math.max(0, box.w - stroke);
  const h = Math.max(0, box.h - stroke);
  const rect = { x: inset, y: inset, width: w, height: h, rx: h / 2 };
  const p = Math.min(1, Math.max(0, progress));

  return (
    <svg
      ref={svg}
      aria-hidden="true"
      focusable="false"
      viewBox={`0 0 ${box.w || 1} ${box.h || 1}`}
      className={`pointer-events-none overflow-visible ${className}`}
    >
      <defs>
        <GoldGradient id={gradient} />
      </defs>
      {track && box.w > 0 && <rect {...rect} fill="none" stroke="currentColor" strokeOpacity={0.2} strokeWidth={stroke} />}
      {box.w > 0 && (
        <rect
          ref={line}
          {...rect}
          fill="none"
          stroke={`url(#${gradient})`}
          strokeWidth={stroke}
          strokeLinecap="round"
          pathLength={1}
          strokeDasharray="1 1"
          style={{ strokeDashoffset: 1 - p, opacity: p > 0.002 ? 1 : 0 }}
        />
      )}
    </svg>
  );
});
