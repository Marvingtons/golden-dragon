"use client";

import { useRef } from "react";
import { ButtonLink } from "@/components/ButtonLink";
import { Clip } from "@/components/Clip";
import { HeroUnderline } from "@/components/gold/HeroUnderline";
import { Photo } from "@/components/Photo";
import { useLenisRef } from "@/components/SmoothScroll";
import { hero } from "@/content/site";
import { gsap, MOTION, PIN, ScrollTrigger, useGSAP } from "@/lib/motion";
import { isPreloading, preloaderDone } from "@/lib/preloader";

type Slot = (typeof hero.tiles)[number]["slot"];

/**
 * Where each tile rests on desktop, in screen units so the clear space for the headline holds at
 * every desktop size, and where it flies in from: `from` is the screen edge and `turn` the
 * rotation it settles out of. `drift` is how far it moves outward as the scene ends, in screens.
 */
const SLOTS: Record<Slot, { className: string; from: "left" | "right" | "top" | "bottom"; turn: number; drift: [number, number] }> = {
  "upper-left": { className: "left-[5vw] top-[13vh] h-[25vh] w-[17vw] rounded-photo", from: "left", turn: -9, drift: [-0.06, -0.12] },
  circle: { className: "left-[31vw] top-[11vh] size-[18vh] rounded-full", from: "top", turn: 8, drift: [-0.01, -0.26] },
  "lower-left": { className: "bottom-[10vh] left-[10vw] h-[24vh] w-[19vw] rounded-photo", from: "bottom", turn: 7, drift: [-0.08, 0.16] },
  "lower-right": { className: "bottom-[8vh] right-[9vw] h-[27vh] w-[17vw] rounded-photo", from: "right", turn: -6, drift: [0.05, 0.24] },
};
/** The hero photo's resting tile, upper right. Measured, never shown. */
const HERO_SLOT = "right-[5vw] top-[11vh] h-[31vh] w-[25vw]";
const HERO_DRIFT: [number, number] = [0.04, -0.18];
const TILE_RADIUS = 20;

/** Tiles arrive dim and grey and brighten to full as the scene completes. */
const DIM = "brightness(0.55) saturate(0.6)";
const FULL = "brightness(1) saturate(1)";

/** "After school, brighter." with each line in a mask and the gold arc under the highlighted word. */
export function RevealHeadline({ className = "" }: { className?: string }) {
  return (
    <h2 className={`relative ${className}`}>
      {hero.reveal.map((line) => {
        const at = line.indexOf(hero.revealHighlight);
        return (
          <span key={line} className="-mb-[.14em] block overflow-hidden pb-[.14em]">
            <span data-reveal-line className="block">
              {at < 0 ? (
                line
              ) : (
                <>
                  {line.slice(0, at)}
                  <span data-underline-word className="inline-block">
                    {hero.revealHighlight}
                  </span>
                  {line.slice(at + hero.revealHighlight.length)}
                </>
              )}
            </span>
          </span>
        );
      })}
      <HeroUnderline />
    </h2>
  );
}

/**
 * The opening. The headline settles in once on load. Then, from 768px with motion, the header
 * pins for two screens of scrolling ("After school, brighter."): the photo shrinks into a rounded
 * tile in the upper right, four clip tiles fly in from the edges and settle, the headline rises
 * into the clear space between them, the tiles brighten from dim to full while a gold arc draws
 * under "brighter.", and at the end the tiles drift apart. Scrubbed, so it all reverses. Below
 * 768px or without motion the header is just the opening photo; BrighterGrid follows it.
 */
export function Hero() {
  const root = useRef<HTMLElement>(null);
  const lenisRef = useLenisRef();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      // The headline settles into place once, at every width.
      mm.add(MOTION, () => {
        document.documentElement.classList.add("anim");
        document.documentElement.classList.remove("pre");

        const intro = gsap
          .timeline({ paused: true })
          .from("[data-headline-line]", { yPercent: 112, stagger: 0.12, duration: 1, ease: "power4.out" }, 0)
          .from("[data-hero-body]", { opacity: 0, y: 24, duration: 0.8, ease: "power3.out", stagger: 0.08 }, 0.3)
          // The gold stroke underlines the highlighted word once the headline has landed.
          .fromTo("h1 [data-underline-path]", { strokeDashoffset: 1.05 }, { strokeDashoffset: 0, duration: 0.9, ease: "power2.inOut" }, 0.85);

        // Always open at the top, and hold the intro until the tab is loaded and visible.
        history.scrollRestoration = "manual";
        ScrollTrigger.clearScrollMemory("manual");
        window.scrollTo(0, 0);

        let live = true;
        let armed = false;
        let started = false;
        const start = () => {
          if (!live || !armed || started || document.hidden) return;
          started = true;
          window.scrollTo(0, 0);
          lenisRef?.current?.scrollTo(0, { immediate: true, force: true });
          ScrollTrigger.update();
          intro.play();
          // Arriving from another page on a section link: go there once the pins are measured.
          const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
          if (target && target !== root.current) {
            ScrollTrigger.refresh();
            window.scrollTo(0, target.getBoundingClientRect().top + window.scrollY);
          }
        };
        const arm = () => {
          armed = true;
          start();
        };
        const whenLoaded = () => void document.fonts.ready.then(arm, arm);

        let fallback = 0;
        if (isPreloading()) {
          // The preloader has already waited for the photo and the fonts.
          void preloaderDone().then(arm);
        } else {
          if (document.readyState === "complete") whenLoaded();
          else window.addEventListener("load", whenLoaded);
          fallback = window.setTimeout(arm, 3000);
        }
        document.addEventListener("visibilitychange", start);

        return () => {
          live = false;
          window.clearTimeout(fallback);
          window.removeEventListener("load", whenLoaded);
          document.removeEventListener("visibilitychange", start);
          history.scrollRestoration = "auto";
        };
      });

      // The "brighter" scene: pinned, desktop only.
      mm.add(PIN, () => {
        const header = root.current;
        const film = header?.querySelector<HTMLElement>("[data-film]");
        const slot = header?.querySelector<HTMLElement>("[data-hero-slot]");
        if (!header || !film || !slot) return;
        const vw = () => header.offsetWidth;
        const vh = () => header.offsetHeight;

        // The photo's resting tile: scaled to cover the slot, cropped to it with clip-path, and
        // moved onto it. All in the film's own (unscaled) units, so one element makes the trip.
        const fit = () => {
          const W = film.offsetWidth || 1;
          const H = film.offsetHeight || 1;
          const s = Math.max(slot.offsetWidth / W, slot.offsetHeight / H);
          const cx = (W - slot.offsetWidth / s) / 2;
          const cy = (H - slot.offsetHeight / s) / 2;
          return {
            s,
            x: slot.offsetLeft + slot.offsetWidth / 2 - W / 2,
            y: slot.offsetTop + slot.offsetHeight / 2 - H / 2,
            clip: `inset(${cy}px ${cx}px ${cy}px ${cx}px round ${TILE_RADIUS / s}px)`,
          };
        };

        const tiles = gsap.utils.toArray<HTMLElement>("[data-scene-tile]", header);
        const labels = gsap.utils.toArray<HTMLElement>("[data-scene-label]", header);
        const tileSlots = hero.tiles.map((t) => SLOTS[t.slot]);
        // Off-screen start for each tile, past the edge it comes from (offsets ignore transforms).
        // The tile's frame (its <figure>) holds its place in the header.
        const away = (el: HTMLElement, from: (typeof tileSlots)[number]["from"]) => {
          const box = el.parentElement ?? el;
          const pad = 120;
          if (from === "left") return { x: -(box.offsetLeft + box.offsetWidth + pad), y: vh() * 0.06 };
          if (from === "right") return { x: vw() - box.offsetLeft + pad, y: vh() * 0.08 };
          if (from === "top") return { x: -vw() * 0.04, y: -(box.offsetTop + box.offsetHeight + pad) };
          return { x: vw() * 0.05, y: vh() - box.offsetTop + pad };
        };

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: header,
            start: "top top",
            end: "+=200%",
            pin: true,
            scrub: 0.6,
            invalidateOnRefresh: true,
          },
        });

        // 1. The opening copy clears and the photo shrinks into its tile, dimming as it goes.
        tl.to("[data-hero-copy], [data-hero-shade]", { opacity: 0, duration: 0.1 }, 0)
          .fromTo(
            film,
            { x: 0, y: 0, scale: 1, clipPath: "inset(0px 0px 0px 0px round 0px)", filter: FULL },
            {
              x: () => fit().x,
              y: () => fit().y,
              scale: () => fit().s,
              clipPath: () => fit().clip,
              filter: DIM,
              ease: "power2.inOut",
              duration: 0.32,
            },
            0,
          );

        // 2. The four tiles fly in from the edges, turning square as they land; each label follows.
        tiles.forEach((tile, i) => {
          const s = tileSlots[i];
          if (!s) return;
          const at = 0.1 + i * 0.06;
          tl.fromTo(
            tile,
            { x: () => away(tile, s.from).x, y: () => away(tile, s.from).y, rotate: s.turn, filter: DIM },
            { x: 0, y: 0, rotate: 0, ease: "power3.out", duration: 0.26 },
            at,
          );
          const label = labels[i];
          if (label) tl.fromTo(label, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.06 }, at + 0.22);
        });

        // 3. The headline rises into the clear space once the photo has left it.
        // y is explicit so a remount (React dev mode) cannot inherit a leftover pixel offset.
        tl.fromTo("[data-scene] [data-reveal-line]", { y: 0, yPercent: 118 }, { y: 0, yPercent: 0, stagger: 0.05, ease: "power2.out", duration: 0.16 }, 0.3);

        // 4. Everything brightens to full, and the gold arc draws under "brighter." as it does.
        tl.to([film, ...tiles], { filter: FULL, duration: 0.38, ease: "power1.inOut" }, 0.44)
          .fromTo("[data-scene] [data-underline-path]", { strokeDashoffset: 1.05 }, { strokeDashoffset: 0, duration: 0.22, ease: "power2.inOut" }, 0.6);

        // 5. The tiles drift apart at different speeds as the next section arrives.
        const end = 0.84;
        tl.to(film, { x: () => fit().x + vw() * HERO_DRIFT[0], y: () => fit().y + vh() * HERO_DRIFT[1], duration: 0.16 }, end);
        tiles.forEach((tile, i) => {
          const d = tileSlots[i]?.drift ?? [0, 0];
          tl.to(tile, { x: () => vw() * d[0], y: () => vh() * d[1], duration: 0.16 }, end);
        });
        tl.to("[data-scene-label]", { opacity: 0, duration: 0.08 }, end);
        tl.to("[data-scene] h2", { y: () => -vh() * 0.04, duration: 0.16 }, end);

        return () => gsap.set(film, { clearProps: "transform,clipPath,filter" });
      });
    },
    { scope: root },
  );

  return (
    <header
      ref={root}
      id="top"
      data-dark
      className="relative h-screen min-h-[560px] overflow-hidden bg-navy text-white"
    >
      <div data-film className="absolute inset-0 z-[2] origin-center overflow-hidden bg-navy-deep will-change-transform">
        <Photo
          photo={hero.photo}
          className="absolute inset-0"
          overlay={
            <div
              data-hero-shade
              className="absolute inset-0 bg-[linear-gradient(to_top,color-mix(in_srgb,var(--navy)_80%,transparent),color-mix(in_srgb,var(--navy)_0%,transparent)_58%)]"
            />
          }
        />
        <div
          data-hero-copy
          className="absolute bottom-[7vh] left-[5vw] right-[5vw] flex flex-wrap items-end justify-between gap-8 text-white"
        >
          <div>
            <h1 data-intro className="relative text-[clamp(44px,8.2vw,150px)] tracking-[-.045em]">
              {hero.headline.map((line) => {
                const at = line.indexOf(hero.highlight);
                return (
                  <span key={line} className="-mb-[.1em] block overflow-hidden pb-[.1em]">
                    <span data-headline-line className="block">
                      {at < 0 ? (
                        line
                      ) : (
                        <>
                          {line.slice(0, at)}
                          <span data-underline-word className="inline-block">
                            {hero.highlight}
                          </span>
                          {line.slice(at + hero.highlight.length)}
                        </>
                      )}
                    </span>
                  </span>
                );
              })}
              {/* Outside the line masks, so the stroke can sit below the descenders. */}
              <HeroUnderline />
            </h1>
            <div data-intro data-hero-body className="mt-[4vh]">
              <ButtonLink link={hero.tour} />
            </div>
          </div>
          <p data-intro data-hero-body className="max-w-[30ch] text-[17px] font-medium">
            {hero.body}
          </p>
        </div>
      </div>
      {/* The scene: from 768px with motion. After the film in reading order; the film stays on top
          (z-index) until it has shrunk into its tile. Under 768px, BrighterGrid carries the same content. */}
      <div data-scene className="absolute inset-0 hidden anim:md:block">
        <div data-hero-slot aria-hidden="true" className={`pointer-events-none invisible absolute ${HERO_SLOT}`} />

        {hero.tiles.map((tile) => (
          <figure key={tile.label} className={`absolute m-0 ${SLOTS[tile.slot].className}`}>
            <div data-scene-tile data-cursor="play" className="absolute inset-0 overflow-hidden bg-navy-soft [border-radius:inherit]">
              <Clip src={tile.clip} />
            </div>
            <figcaption data-scene-label className="lab absolute left-0 top-full mt-3 whitespace-nowrap text-white/80">
              {tile.label}
            </figcaption>
          </figure>
        ))}

        <div className="absolute inset-0 grid place-items-center">
          <RevealHeadline className="whitespace-nowrap text-center text-[clamp(48px,7.6vw,140px)]" />
        </div>
      </div>

    </header>
  );
}
