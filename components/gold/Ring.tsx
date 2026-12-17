"use client";

import { forwardRef, useEffect, useId, useImperativeHandle, useRef } from "react";
import { GoldGradient } from "@/components/gold/GoldGradient";
import { gsap, IRIS, MOTION, ScrollTrigger, useGSAP } from "@/lib/motion";

/** Stroke width in screen px: thin on small rings, heavier on large ones. */
const STROKE = { sm: 3, lg: 5 };

/** Draws an arc (from Ring's arcRef) to `p`, 0 to 1. For animation loops, where a re-render per frame would be waste. */
export function drawRing(arc: SVGCircleElement | null, p: number) {
  if (!arc) return;
  const v = Math.min(1, Math.max(0, p));
  arc.style.strokeDashoffset = String(1 - v);
  // A zero-length dash still paints its round caps as a dot.
  arc.style.opacity = v > 0.002 ? "1" : "0";
}

type RingProps = {
  /** How much of the circle is drawn, 0 to 1, clockwise from 12 o'clock. */
  progress: number;
  size?: keyof typeof STROKE;
  /** A faint full circle behind the arc, in the current text color. */
  track?: boolean;
  /**
   * Sweep from this value to `progress` as the ring scrolls into view (once). Without motion the
   * ring simply shows `progress`.
   */
  sweepFrom?: number;
  /** Seconds the sweep takes. */
  sweepDuration?: number;
  /** Size and position. The SVG is square; the stroke is centred on its edge. */
  className?: string;
};

/**
 * The gold ring: an arc that fills as progress. The site's one decorative motif. Decorative only:
 * whatever it shows is also said in text nearby.
 */
export const Ring = forwardRef<SVGCircleElement, RingProps>(function Ring(
  { progress, size = "sm", track = false, sweepFrom, sweepDuration = 1.4, className = "" },
  ref,
) {
  const svg = useRef<SVGSVGElement>(null);
  const arc = useRef<SVGCircleElement>(null);
  useImperativeHandle(ref, () => arc.current as SVGCircleElement, []);
  const gradient = `ring-${useId().replace(/:/g, "")}`;
  const width = STROKE[size];
  const p = Math.min(1, Math.max(0, progress));

  // Keeps the stroke at its px width whatever size the ring is drawn. (vector-effect would do it,
  // but then Chrome measures the dashes in screen px and ignores pathLength.)
  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    const fit = () => {
      const units = String((width * 100) / Math.max(1, el.getBoundingClientRect().width));
      el.querySelectorAll("circle").forEach((c) => c.setAttribute("stroke-width", units));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [width]);

  useGSAP(
    () => {
      if (sweepFrom === undefined) return;
      gsap.matchMedia().add(MOTION, () => {
        const el = arc.current;
        if (!el) return;
        const state = { p: sweepFrom };
        drawRing(el, sweepFrom);
        const tween = gsap.to(state, {
          p,
          duration: sweepDuration,
          ease: IRIS,
          paused: true,
          onUpdate: () => drawRing(el, state.p),
        });
        ScrollTrigger.create({ trigger: el, start: "top 85%", once: true, onEnter: () => void tween.play() });
        return () => drawRing(el, p);
      });
    },
    { dependencies: [p, sweepFrom] },
  );

  return (
    <svg
      ref={svg}
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 100 100"
      className={`overflow-visible ${className}`}
    >
      <defs>
        <GoldGradient id={gradient} />
      </defs>
      {track && (
        <circle
          cx="50"
          cy="50"
          r="50"
          fill="none"
          stroke="currentColor"
          strokeOpacity={0.16}
          strokeWidth={width}
        />
      )}
      <circle
        ref={arc}
        cx="50"
        cy="50"
        r="50"
        fill="none"
        stroke={`url(#${gradient})`}
        strokeWidth={width}
        strokeLinecap="round"
        pathLength={1}
        strokeDasharray="1 1"
        transform="rotate(-90 50 50)"
        style={{ strokeDashoffset: 1 - p, opacity: p > 0.002 ? 1 : 0 }}
      />
    </svg>
  );
});
