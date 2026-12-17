"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { gsap, IRIS, MOTION, motionOK, ScrollTrigger, useGSAP } from "@/lib/motion";

const DURATION = 0.9;
const shut = (origin: string) => `circle(0% at ${origin})`;

/**
 * The open radius: 75%, or more when the origin is off centre and 75% would leave a corner
 * uncovered. circle() percentages are of the box's diagonal over root 2.
 */
function open(origin: string, el: HTMLElement) {
  const [x = 50, y = 50] = origin.split(/\s+/).map((v) => parseFloat(v));
  const w = el.offsetWidth || 1;
  const h = el.offsetHeight || 1;
  const fx = Math.max(x, 100 - x) / 100;
  const fy = Math.max(y, 100 - y) / 100;
  const needed = (Math.hypot(fx * w, fy * h) / (Math.hypot(w, h) / Math.SQRT2)) * 100;
  return `circle(${Math.max(75, Math.ceil(needed) + 1)}% at ${origin})`;
}

/** Each newly revealed layer goes above every earlier one, whichever stack it is in. */
let top = 1;

type CircleRevealProps = {
  children: ReactNode;
  /**
   * Controlled: the media opens over whatever is under it each time this turns true, and stays
   * open when it turns false (the next one covers it). Use for stacks that swap. Leave it out to
   * open once as the element scrolls into view.
   */
  active?: boolean;
  /** Where the circle grows from, as a CSS position: "50% 50%", "0% 100%". */
  origin?: string;
  /** Positions and sizes the frame. */
  className?: string;
};

/**
 * Opens its media through a growing circle: clip-path circle() from 0% to 75% at `origin` (further
 * when an off-centre origin needs it to cover the corners), 900ms, cubic-bezier(.7,0,.2,1). Without motion, the media is simply there (or, in a stack, the active
 * layer is the one shown).
 */
export function CircleReveal({ children, active, origin = "50% 50%", className = "" }: CircleRevealProps) {
  const el = useRef<HTMLDivElement>(null);
  const controlled = active !== undefined;
  const first = useRef(true);

  // Scroll mode: open once on entering the viewport.
  useGSAP(
    () => {
      if (controlled) return;
      gsap.matchMedia().add(MOTION, () => {
        const node = el.current;
        if (!node) return;
        gsap.set(node, { clipPath: shut(origin) });
        ScrollTrigger.create({
          trigger: node,
          start: "top 85%",
          once: true,
          onEnter: () => void gsap.to(node, { clipPath: open(origin, node), duration: DURATION, ease: IRIS }),
        });
        return () => gsap.set(node, { clearProps: "clipPath" });
      });
    },
    { dependencies: [controlled, origin] },
  );

  // Controlled mode: open over the stack each time it becomes active.
  useEffect(() => {
    const node = el.current;
    if (!controlled || !node) return;
    const animate = motionOK() && !first.current;
    first.current = false;
    if (!active) {
      // Hidden from the start, until its turn; afterwards it stays open beneath the newer layer.
      if (!node.dataset.opened) gsap.set(node, { clipPath: shut(origin) });
      return;
    }
    node.dataset.opened = "1";
    node.style.zIndex = String(++top);
    if (animate) {
      gsap.fromTo(node, { clipPath: shut(origin) }, { clipPath: open(origin, node), duration: DURATION, ease: IRIS, overwrite: true });
    } else {
      gsap.set(node, { clipPath: open(origin, node), overwrite: true });
    }
  }, [active, controlled, origin]);

  return (
    // data-shut keeps a waiting layer closed from the first paint; once opened, GSAP's inline
    // clip-path wins over it.
    <div ref={el} data-shut={controlled && !active ? "" : undefined} className={className}>
      {children}
    </div>
  );
}
