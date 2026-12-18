"use client";

import { useRef } from "react";
import { Clip } from "@/components/Clip";
import { DirectionLink, DirectionName, HERO_SLOT, RevealHeadline, SLOTS, tileMedia } from "@/components/sections/Foundation";
import { foundation, type Direction } from "@/content/site";
import { BRUSH, gsap, MOTION, useGSAP } from "@/lib/motion";

/** The motion below runs on phones only. */
const SMALL = `(max-width: 767px) and ${MOTION}`;

const HERO_FILM = { media: { film: "class" } } as const;

/**
 * "One foundation. Five directions." without pinning. Below 768px: the headline, the hero film as
 * a wide tile, then the other four two by two. With motion, the lines rise through their masks, the
 * tiles enter in a stagger under a navy veil that clears as they come up the screen, and the gold
 * brush stroke paints on under "directions.". From 768px it shows only without motion (html.anim
 * is off), as the scene's final arrangement with posters.
 */
export function FoundationGrid() {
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

  const poster = (tile: Pick<Direction, "media">) => {
    const m = tileMedia(tile);
    // eslint-disable-next-line @next/next/no-img-element -- a poster frame, already small
    return <img src={m.poster} alt="" loading="lazy" decoding="async" className="absolute inset-0 size-full object-cover" style={{ objectPosition: m.position }} />;
  };

  return (
    <>
      {/* Phones: the headline and line, the hero film wide, then the other four two by two. */}
      <section ref={root} data-dark className="bg-navy px-5 pb-[12vh] pt-[10vh] text-white md:hidden tablet:px-[6vw]">
        <RevealHeadline className="text-[clamp(38px,11.6vw,90px)]" />
        <p className="mb-[6vh] mt-[34px] text-[17px] leading-[1.45] text-white/80">{foundation.line}</p>
        <div data-grid-tile>
          <div className="relative aspect-video overflow-hidden rounded-photo bg-navy-soft">
            <Clip {...tileMedia(HERO_FILM)} />
            <div data-grid-veil aria-hidden="true" className="absolute inset-0 bg-navy opacity-0" />
          </div>
          <p className="mt-3">
            <DirectionName tile={foundation.heroTile} />
          </p>
        </div>
        <ul className="mt-7 grid grid-cols-2 gap-x-3 gap-y-7">
          {foundation.tiles.map((tile) => (
            <li key={tile.label} data-grid-tile>
              <DirectionLink tile={tile} className="block">
                <span className={`relative block aspect-square overflow-hidden bg-navy-soft ${tile.slot === "circle" ? "rounded-full" : "rounded-photo"}`}>
                  <Clip {...tileMedia(tile)} />
                  <span data-grid-veil aria-hidden="true" className="absolute inset-0 bg-navy opacity-0" />
                </span>
                <span className="mt-3 block">
                  <DirectionName tile={tile} />
                </span>
              </DirectionLink>
            </li>
          ))}
        </ul>
      </section>

      {/* From 768px without motion: the pinned scene's last frame, standing still, with posters. */}
      <section data-dark className="relative hidden h-screen min-h-[560px] overflow-hidden bg-navy text-white md:block anim:hidden">
        <div className="absolute inset-x-0 top-[55%] flex -translate-y-1/2 flex-col items-center text-center">
          <RevealHeadline className="whitespace-nowrap text-[min(6vw,11vh)]" />
          <p className="mt-[clamp(26px,4.6vh,48px)] max-w-[40vw] [text-wrap:balance] text-[clamp(15px,1.3vw,20px)] leading-[1.45] text-white/80">{foundation.line}</p>
        </div>
        <div className={`${HERO_SLOT.className} overflow-hidden bg-navy-soft`}>{poster(HERO_FILM)}</div>
        <p className={HERO_SLOT.label}>
          <DirectionName tile={foundation.heroTile} />
        </p>
        <ul className="directions">
          {foundation.tiles.map((tile) => (
            <li key={tile.label} className={`absolute ${SLOTS[tile.slot].className}`}>
              <DirectionLink tile={tile} className="absolute inset-0 block [border-radius:inherit]">
                <span className="absolute inset-0 block overflow-hidden bg-navy-soft [border-radius:inherit]">
                  {poster(tile)}
                  <span aria-hidden="true" className="direction-dim" />
                </span>
                <span className={`absolute whitespace-nowrap ${SLOTS[tile.slot].label}`}>
                  <DirectionName tile={tile} />
                </span>
              </DirectionLink>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
