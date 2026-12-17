"use client";

import { useRef } from "react";
import { gsap, MOTION, ScrollTrigger, useGSAP } from "@/lib/motion";

/**
 * A figure that counts up from zero once its block comes into view, keeping whatever follows the
 * leading number ("+", ":00 pm"). Readers get the full value once; the counting text is hidden
 * from them. Without motion it simply shows the value.
 */
export function CountUp({ value }: { value: string }) {
  const el = useRef<HTMLSpanElement>(null);

  useGSAP(() => {
    const node = el.current;
    const match = /^(\d+)(.*)$/s.exec(value);
    if (!node || !match) return;
    const target = Number(match[1]);
    const rest = match[2] ?? "";

    gsap.matchMedia().add(MOTION, () => {
      const count = { n: 0 };
      const show = () => {
        node.textContent = `${Math.round(count.n)}${rest}`;
      };
      show();
      const tween = gsap.to(count, { n: target, duration: 1.2, ease: "power2.out", paused: true, onUpdate: show });
      ScrollTrigger.create({
        trigger: node.closest("[data-block]") ?? node,
        start: "top 75%",
        once: true,
        onEnter: () => void tween.play(),
      });
      return () => {
        node.textContent = value;
      };
    });
  });

  return (
    <>
      <span className="sr-only">{value}</span>
      <span ref={el} aria-hidden="true">
        {value}
      </span>
    </>
  );
}
