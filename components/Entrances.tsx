"use client";

import { ENTRANCE, gsap, MOTION, RISE, ScrollTrigger, useGSAP } from "@/lib/motion";

/**
 * The one entrance on the page. Everything marked data-reveal fades in and rises 24px once as it
 * enters the viewport (700ms, cubic-bezier(.2,.7,.2,1)). Items sharing a data-reveal-group are
 * staggered. Headings marked data-lines rise line by line through their masks (Lines with
 * `mask`). Rendered after every section, so all of them are in the document when it runs.
 */
export function Entrances() {
  useGSAP(() => {
    gsap.matchMedia().add(MOTION, () => {
      const groups = new Map<Element, HTMLElement[]>();
      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
        const group = el.closest("[data-reveal-group]") ?? el;
        groups.set(group, [...(groups.get(group) ?? []), el]);
      });

      groups.forEach((items) => {
        gsap.set(items, { opacity: 0, y: ENTRANCE.y });
        ScrollTrigger.batch(items, {
          start: "top 95%",
          once: true,
          onEnter: (entered) => {
            gsap.to(entered, {
              opacity: 1,
              y: 0,
              duration: ENTRANCE.duration,
              ease: RISE,
              stagger: 0.08,
              clearProps: "opacity,transform",
            });
          },
        });
      });

      gsap.utils.toArray<HTMLElement>("[data-lines]").forEach((heading) => {
        const lines = heading.querySelectorAll("[data-line]");
        gsap.set(lines, { yPercent: 110 });
        ScrollTrigger.create({
          trigger: heading,
          start: "top 90%",
          once: true,
          onEnter: () =>
            void gsap.to(lines, { yPercent: 0, duration: 0.9, ease: RISE, stagger: 0.09, clearProps: "transform" }),
        });
      });
    });
  });
  return null;
}
