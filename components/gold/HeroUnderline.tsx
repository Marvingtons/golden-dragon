"use client";

import { useEffect, useId, useRef } from "react";
import { GoldGradient } from "@/components/gold/GoldGradient";

const STROKE = 10;

/**
 * The gold stroke under the hero's highlighted word (marked data-underline-word). It sits in
 * the positioned heading, outside the line masks, and is placed under the word by measurement.
 * `smile` curves it up at both ends. The entrance draws it; without motion it is simply there.
 */
export function HeroUnderline({ smile = false }: { smile?: boolean }) {
  const svg = useRef<SVGSVGElement>(null);
  const path = useRef<SVGPathElement>(null);
  const gradient = `gold-${useId().replace(/:/g, "")}`;

  useEffect(() => {
    const el = svg.current;
    const line = path.current;
    const heading = el?.parentElement;
    const word = heading?.querySelector<HTMLElement>("[data-underline-word]");
    if (!el || !line || !heading || !word) return;

    const place = () => {
      // Offsets ignore the intro's transforms, so this is the word's resting place.
      let x = 0;
      let y = 0;
      for (let n: HTMLElement | null = word; n && n !== heading; n = n.offsetParent as HTMLElement | null) {
        x += n.offsetLeft;
        y += n.offsetTop;
      }
      const w = word.offsetWidth;
      const em = parseFloat(getComputedStyle(heading).fontSize);
      const h = STROKE * 3;
      el.style.left = `${x - STROKE}px`;
      el.style.top = `${y + word.offsetHeight + em * 0.06}px`;
      el.setAttribute("width", String(w + STROKE * 2));
      el.setAttribute("height", String(h));
      const s = STROKE;
      line.setAttribute(
        "d",
        smile
          ? // A shallow upward curve, like a smile under the word.
            `M${s},${h * 0.2}Q${w / 2 + s},${h * 0.95} ${w + s},${h * 0.2}`
          : // A slight swoosh, lifting at the end.
            `M${s},${h * 0.45}Q${w * 0.45 + s},${h * 0.85} ${w + s},${h * 0.3}`,
      );
    };

    place();
    const observer = new ResizeObserver(place);
    observer.observe(heading);
    void document.fonts.ready.then(place);
    return () => observer.disconnect();
  }, [smile]);

  return (
    <svg
      ref={svg}
      aria-hidden="true"
      focusable="false"
      className="pointer-events-none absolute left-0 top-0 overflow-visible"
      width="0"
      height="0"
    >
      <defs>
        <GoldGradient id={gradient} />
      </defs>
      <path
        ref={path}
        data-underline-path
        fill="none"
        stroke={`url(#${gradient})`}
        strokeWidth={STROKE}
        strokeLinecap="round"
        pathLength={1}
        strokeDasharray="1 1.1"
        strokeDashoffset={0}
      />
    </svg>
  );
}
