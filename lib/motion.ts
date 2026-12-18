"use client";

import type { RefObject } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(useGSAP, ScrollTrigger, CustomEase);

export { CustomEase, gsap, ScrollTrigger, useGSAP };

export const MOTION = "(prefers-reduced-motion: no-preference)";
/** Wide-screen extras (the statement's word fade, the class preview) run from this width up. */
export const WIDE = `(min-width: 801px) and ${MOTION}`;
/** The signature sections switch to their desktop layouts here. Matches Tailwind's `md`. */
export const DESK = "(min-width: 768px)";
/** The two pinned scenes (the five-tile scene after the hero and the afternoon clock) pin from 768px up, with motion. */
export const PIN = `${DESK} and ${MOTION}`;
export const CLOCK = PIN;
/** A mouse or trackpad: hover previews only run here. */
export const FINE = "(hover: hover) and (pointer: fine)";

/** The site's one entrance curve: fade and rise. */
export const RISE = CustomEase.create("hwgd-rise", "0.2,0.7,0.2,1");
/** The circle reveal's curve. */
export const IRIS = CustomEase.create("hwgd-iris", "0.7,0,0.2,1");
/** A brush-stroke underline painting on. */
export const BRUSH = CustomEase.create("hwgd-brush", "0.5,0,0.15,1");
/** The quiet entrance: rise this far, over this long. */
export const ENTRANCE = { y: 24, duration: 0.7 };

/** Whether motion is allowed right now. False on the server. */
export const motionOK = () => typeof window !== "undefined" && matchMedia(MOTION).matches;

type Scene = () => void | (() => void);

/**
 * Scoped animations for one section. `motion` runs at every width, `wide` from 801px up.
 * Neither runs under prefers-reduced-motion. Everything is reverted on unmount or when the
 * media query stops matching.
 */
export function useScene(
  scope: RefObject<HTMLElement>,
  { motion, wide }: { motion?: Scene; wide?: Scene },
) {
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      if (motion) mm.add(MOTION, () => motion());
      if (wide) mm.add(WIDE, () => wide());
    },
    { scope },
  );
}

/**
 * Puts triggers in document order, then measures. A pin adds scroll distance to everything
 * after it, so ScrollTrigger has to measure them top to bottom.
 */
export function refreshInPageOrder() {
  ScrollTrigger.sort((a: ScrollTrigger, b: ScrollTrigger) => {
    const x = a.trigger;
    const y = b.trigger;
    if (!x || !y) return x ? 1 : y ? -1 : 0;
    if (x === y) return 0;
    return x.compareDocumentPosition(y) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
  });
  ScrollTrigger.refresh();
}
