"use client";

import { useRef } from "react";
import { Clip } from "@/components/Clip";
import { RevealHeadline } from "@/components/sections/Hero";
import { hero } from "@/content/site";
import { BRUSH, gsap, MOTION, useGSAP } from "@/lib/motion";

/** Below 768px, and at every width without motion, in place of the pinned scene. */
const SMALL = `(max-width: 767px) and ${MOTION}`;

/**
 * "After school, brighter." without pinning: the headline, then the four clips two by two. With
 * motion, the lines rise through their masks, the tiles enter in a stagger under a navy veil that
 * clears as they come up the screen, and the gold brush stroke paints on under "brighter.". Without
 * motion it is all simply there.
 */
export function BrighterGrid() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      gsap.matchMedia().add(SMALL, () => {
        gsap.fromTo(
          "[data-reveal-line]",
          { y: 0, yPercent: 118 },
          { y: 0, yPercent: 0, stagger: 0.1, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: root.current, start: "top 80%", once: true } },
        );
        gsap.fromTo(
          "[data-underline-path]",
          { strokeDashoffset: 1 },
          { strokeDashoffset: 0, duration: 0.7, ease: BRUSH, autoRound: false, delay: 0.5, scrollTrigger: { trigger: root.current, start: "top 80%", once: true } },
        );
        gsap.utils.toArray<HTMLElement>("[data-grid-tile]").forEach((tile, i) => {
          gsap.fromTo(
            tile,
            { opacity: 0, y: 40, rotate: i % 2 ? 3 : -3 },
            { opacity: 1, y: 0, rotate: 0, duration: 0.8, delay: (i % 2) * 0.1, ease: "power3.out", scrollTrigger: { trigger: tile, start: "top 92%", once: true } },
          );
          // A navy veil clears over the playing clip (no CSS filter on video).
          gsap.fromTo(
            tile.querySelector("[data-grid-veil]"),
            { opacity: 0.45 },
            { opacity: 0, ease: "none", scrollTrigger: { trigger: tile, start: "top 95%", end: "center 55%", scrub: 0.6 } },
          );
        });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} data-dark className="bg-navy px-5 pb-[12vh] pt-[10vh] text-white anim:md:hidden tablet:px-[6vw]">
      <RevealHeadline className="mb-[6vh] text-[clamp(48px,13vw,120px)]" />
      <ul className="grid grid-cols-2 gap-x-3 gap-y-6">
        {hero.tiles.map((tile) => (
          <li key={tile.label} data-grid-tile>
            <div
              data-grid-media
             
              className={`relative aspect-square overflow-hidden bg-navy-soft ${tile.slot === "circle" ? "rounded-full" : "rounded-photo"}`}
            >
              <Clip src={tile.clip} />
              <div data-grid-veil aria-hidden="true" className="absolute inset-0 bg-navy opacity-0" />
            </div>
            <span className="lab mt-3 block text-white/80">{tile.label}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
