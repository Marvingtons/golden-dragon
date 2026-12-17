"use client";

import { createContext, useContext, useRef, type MutableRefObject, type ReactNode } from "react";
import Lenis from "lenis";
import { gsap, MOTION, ScrollTrigger, useGSAP } from "@/lib/motion";

type LenisRef = MutableRefObject<Lenis | null>;
const LenisContext = createContext<LenisRef | null>(null);

/** The live Lenis instance, or a ref holding null under reduced motion. */
export const useLenisRef = () => useContext(LenisContext);

export function SmoothScroll({ children }: { children: ReactNode }) {
  const ref: LenisRef = useRef<Lenis | null>(null);

  useGSAP(() => {
    gsap.matchMedia().add(MOTION, () => {
      const lenis = new Lenis({ lerp: 0.09 });
      const tick = (time: number) => lenis.raf(time * 1000);
      lenis.on("scroll", ScrollTrigger.update);
      // One frame loop: GSAP's ticker drives Lenis, and ScrollTrigger reads Lenis's position.
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      ref.current = lenis;
      return () => {
        gsap.ticker.remove(tick);
        gsap.ticker.lagSmoothing(500, 33);
        lenis.destroy();
        ref.current = null;
      };
    });
  });

  return <LenisContext.Provider value={ref}>{children}</LenisContext.Provider>;
}
