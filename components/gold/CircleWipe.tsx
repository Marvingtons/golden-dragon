"use client";

import { useRef, type ReactNode } from "react";
import { gsap, MOTION, useGSAP } from "@/lib/motion";

/** How far the section's top travels up the screen while the circle grows, in screens. */
const SPAN = 0.4;

type CircleWipeProps = {
  /** The outgoing section's color, showing until the circle covers it: "bg-navy". */
  under: string;
  /** This section's own background: "bg-paper". */
  over: string;
  className?: string;
  children: ReactNode;
};

/**
 * Where a dark section meets a light one: this section's background grows as a circle from the
 * bottom centre of the screen, scrubbed over the first 40% of a screen as it comes up. Used at
 * no more than three boundaries. Without motion the background is simply there.
 */
export function CircleWipe({ under, over, className = "", children }: CircleWipeProps) {
  const root = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION, () => {
        const el = root.current;
        const bg = layer.current;
        if (!el || !bg) return;
        // The centre sits where the bottom of the screen is once the scrub ends, so the circle
        // rises into view; the end radius covers the whole section from there.
        const y = () => window.innerHeight * SPAN;
        const radius = () => Math.hypot(el.offsetWidth / 2, Math.max(y(), el.offsetHeight - y())) + 2;
        gsap.fromTo(
          bg,
          { clipPath: () => `circle(0px at 50% ${y()}px)` },
          {
            clipPath: () => `circle(${radius()}px at 50% ${y()}px)`,
            ease: "power1.in",
            scrollTrigger: {
              trigger: el,
              start: "top bottom",
              end: () => `+=${window.innerHeight * SPAN}`,
              scrub: true,
              invalidateOnRefresh: true,
            },
          },
        );
        return () => gsap.set(bg, { clearProps: "clipPath" });
      });
    },
    { scope: root },
  );

  return (
    <div ref={root} className={`relative ${under} ${className}`}>
      <div ref={layer} aria-hidden="true" className={`absolute inset-0 ${over}`} />
      <div className="relative">{children}</div>
    </div>
  );
}
