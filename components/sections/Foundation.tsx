"use client";

import type { MouseEvent, ReactNode } from "react";
import { HeroUnderline } from "@/components/gold/HeroUnderline";
import { useLenisRef } from "@/components/SmoothScroll";
import { foundation, type Direction } from "@/content/site";
import { CLASS_INDEX_ID, classesHref, pickClasses } from "@/lib/class-filter";
import { FILMS } from "@/lib/media";

/** The parts of "One foundation. Five directions." shared by the pinned scene (Hero) and FoundationGrid. */

/**
 * Where each tile rests on desktop, in screen units so the clear space for the headline holds at
 * every desktop size, and where it flies in from: `from` is the screen edge and `turn` the
 * rotation it settles out of. `drift` is how far it moves outward as the scene ends, in screens.
 * The tops stay clear of the nav pill (it ends 72px down). `label` places the tile's label: under
 * it, or beside the circle, where the headline comes up close below.
 */
export const SLOTS: Record<
  Direction["slot"],
  { className: string; label: string; from: "left" | "right" | "top" | "bottom"; turn: number; drift: [number, number] }
> = {
  "upper-left": { className: "left-[5vw] top-[max(14vh,108px)] h-[26vh] w-[16vw] rounded-photo", label: "left-0 top-full mt-3", from: "left", turn: -9, drift: [-0.06, -0.12] },
  circle: { className: "left-[31vw] top-[max(11vh,92px)] size-[min(21vh,15vw)] rounded-full", label: "left-full top-1/2 ml-4 -translate-y-1/2", from: "top", turn: 8, drift: [-0.01, -0.26] },
  "lower-left": { className: "bottom-[max(11vh,76px)] left-[8vw] h-[24vh] w-[17vw] rounded-photo", label: "left-0 top-full mt-3", from: "bottom", turn: 7, drift: [-0.08, 0.16] },
  "lower-right": { className: "bottom-[max(10vh,76px)] right-[8vw] h-[26vh] w-[16vw] rounded-photo", label: "right-0 top-full mt-3 text-right", from: "right", turn: -6, drift: [0.05, 0.24] },
};

/** The hero film's tile, upper right: must match HERO_K, HERO_RIGHT and heroTop in Hero. */
export const HERO_SLOT = {
  className: "absolute right-[5%] top-[max(13%,108px)] h-1/4 w-1/4 rounded-photo",
  label: "absolute right-[5%] top-[calc(max(13%,108px)+25%+12px)] whitespace-nowrap text-right",
};

/** A tile's video and poster. Films use their 720 file: a tile is never wider than a phone. */
export function tileMedia({ media }: Pick<Direction, "media">) {
  if ("clip" in media) return { src: `${media.clip}.mp4`, poster: `${media.clip}.jpg`, position: media.position };
  const f = FILMS[media.film];
  return { src: f.mp4720, poster: f.poster, position: f.position };
}

/** One word in bold, and a short muted line under it. */
export function DirectionName({ tile }: { tile: { readonly label: string; readonly line: string } }) {
  return (
    <>
      <b className="direction-name text-[17px] font-semibold leading-[1.3] text-white">{tile.label}</b>
      <span className="block text-[14px] leading-[1.35] text-white/70">{tile.line}</span>
    </>
  );
}

/** A tile that opens the class index on its group. On the home page it filters and scrolls there. */
export function DirectionLink({ tile, className = "", children }: { tile: Direction; className?: string; children: ReactNode }) {
  const lenisRef = useLenisRef();
  const href = classesHref(tile.groups);

  const onClick = (e: MouseEvent) => {
    const target = document.getElementById(CLASS_INDEX_ID);
    if (!target || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    pickClasses(tile.groups);
    window.history.replaceState(window.history.state, "", href);
    target.focus({ preventScroll: true });
    const lenis = lenisRef?.current;
    if (lenis) lenis.scrollTo(target, { duration: 1.6 });
    else target.scrollIntoView();
  };

  return (
    <a href={href} onClick={onClick} className={`direction no-underline ${className}`}>
      {children}
    </a>
  );
}

/** The headline, each line in a mask, with a gold brush stroke under the highlighted word. */
export function RevealHeadline({ className = "" }: { className?: string }) {
  return (
    <h2 className={`relative ${className}`}>
      {foundation.headline.map((line) => {
        const at = line.indexOf(foundation.highlight);
        return (
          <span key={line} className="-mb-[.14em] block overflow-hidden pb-[.14em]">
            <span data-reveal-line className="block">
              {at < 0 ? (
                line
              ) : (
                <>
                  {line.slice(0, at)}
                  <span data-underline-word className="inline-block">
                    {foundation.highlight}
                  </span>
                  {line.slice(at + foundation.highlight.length)}
                </>
              )}
            </span>
          </span>
        );
      })}
      <HeroUnderline stroke={2} />
    </h2>
  );
}
