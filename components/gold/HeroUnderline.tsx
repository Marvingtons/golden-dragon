"use client";

import { useEffect, useId, useRef } from "react";
import { BRUSH_UNDERLINES } from "@/components/brand/brush";
import { GoldGradient } from "@/components/gold/GoldGradient";

/** The brush shapes' box. */
const W = 600;
const H = 48;

/**
 * A gold brush stroke under the heading's highlighted word (marked data-underline-word). It sits
 * in the positioned heading, outside the line masks, and is placed under the word by measurement:
 * 108% of the word's width, starting just left of its first letter. `stroke` picks one of the two
 * brush shapes, so neighbouring headings do not repeat.
 *
 * The shape is filled, so it is painted on through a mask: one thick straight line along the
 * stroke (data-underline-path, pathLength 1) whose stroke-dashoffset runs from 1 to 0. It rests at
 * 0, fully painted, so without motion the stroke is simply there. Tween the offset with
 * autoRound: false, or GSAP rounds it to whole pixels and the stroke jumps on in one step.
 */
export function HeroUnderline({ stroke }: { stroke: 1 | 2 }) {
  const svg = useRef<SVGSVGElement>(null);
  const id = useId().replace(/:/g, "");
  const gradient = `brush-g-${id}`;
  const mask = `brush-m-${id}`;

  useEffect(() => {
    const el = svg.current;
    const heading = el?.parentElement;
    const word = heading?.querySelector<HTMLElement>("[data-underline-word]");
    if (!el || !heading || !word) return;

    const place = () => {
      // Offsets ignore the intro's transforms, so this is the word's resting place.
      let x = 0;
      let y = 0;
      for (let n: HTMLElement | null = word; n && n !== heading; n = n.offsetParent as HTMLElement | null) {
        x += n.offsetLeft;
        y += n.offsetTop;
      }
      const em = parseFloat(getComputedStyle(heading).fontSize);
      const w = word.offsetWidth * 1.08;
      el.style.left = `${x - word.offsetWidth * 0.02}px`;
      el.style.top = `${y + em * 0.97}px`;
      el.style.width = `${w}px`;
      el.style.height = `${(w * H) / W}px`;
    };

    place();
    const observer = new ResizeObserver(place);
    observer.observe(heading);
    void document.fonts.ready.then(place);
    return () => observer.disconnect();
  }, []);

  return (
    <svg
      ref={svg}
      aria-hidden="true"
      focusable="false"
      viewBox={`0 0 ${W} ${H}`}
      className="pointer-events-none absolute left-0 top-0 h-0 w-0 overflow-visible"
    >
      <defs>
        <GoldGradient id={gradient} mid={0.6} />
        {/* Wide enough to cover the flecks around the stroke. */}
        <mask id={mask} maskUnits="userSpaceOnUse" x="-20" y="-20" width={W + 60} height={H + 42}>
          <path
            data-underline-path
            d={`M-10,24 L${W + 40},24`}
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
}
