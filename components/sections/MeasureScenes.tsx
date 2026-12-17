"use client";

import { DESK, gsap, MOTION, refreshInPageOrder, useGSAP, WIDE } from "@/lib/motion";

/**
 * Rendered after every section, so its effect runs once all their triggers exist. Measures them
 * in page order on mount, again after fonts load, and whenever a layout breakpoint is crossed.
 */
export function MeasureScenes() {
  useGSAP(() => {
    gsap.matchMedia().add({ motion: MOTION, wide: WIDE, desk: DESK }, () => {
      let live = true;
      refreshInPageOrder();
      void document.fonts.ready.then(() => live && refreshInPageOrder());
      return () => {
        live = false;
      };
    });
  });
  return null;
}
