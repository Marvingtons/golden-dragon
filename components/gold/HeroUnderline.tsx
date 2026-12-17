"use client";

import { useEffect, useRef } from "react";
import { BRUSH_H as H, BRUSH_W as W, BrushStroke } from "@/components/gold/BrushStroke";

/**
 * A gold brush stroke under the heading's highlighted word (marked data-underline-word). It sits
 * in the positioned heading, outside the line masks, and is placed under the word by measurement:
 * 108% of the word's width, starting just left of its first letter. `stroke` picks one of the two
 * brush shapes, so neighbouring headings do not repeat.
 *
 * The stroke itself, and how to paint it on, is BrushStroke.
 */
export function HeroUnderline({ stroke }: { stroke: 1 | 2 }) {
  const svg = useRef<SVGSVGElement>(null);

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

  return <BrushStroke ref={svg} stroke={stroke} className="absolute left-0 top-0 h-0 w-0" />;
}
