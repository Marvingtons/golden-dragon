"use client";

import { useRef } from "react";
import { Motto } from "@/components/brand/Motto";
import { ButtonLink } from "@/components/ButtonLink";
import { Clip } from "@/components/Clip";
import { LoopVideo } from "@/components/media/LoopVideo";
import { DirectionLink, DirectionName, HERO_SLOT, RevealHeadline, SLOTS, tileMedia } from "@/components/sections/Foundation";
import { useLenisRef } from "@/components/SmoothScroll";
import { foundation, hero } from "@/content/site";
import { BRUSH, CustomEase, FINE, gsap, MOTION, PIN, RISE, ScrollTrigger, useGSAP } from "@/lib/motion";
import { setHeroPhase } from "@/lib/nav-gate";
import { isPreloading, preloaderDone } from "@/lib/preloader";

/**
 * The hero photo's resting tile, upper right: the header scaled by HERO_K, so the photo makes the
 * trip as one uniformly scaled element. Still the largest tile.
 */
const HERO_K = 0.25;
const HERO_RIGHT = 0.05;
const heroTop = (h: number) => Math.max(h * 0.13, 108);
const HERO_DRIFT: [number, number] = [0.04, -0.18];
const TILE_RADIUS = 20;
/** The tiles' navy veil at its darkest; it clears as the scene brightens. */
const DIM = 0.45;
/** Where in the scene (0 to 1) the photo has finished moving into its tile. */
const FILM_END = 0.34;
/** Where the tiles start drifting apart at the end of the scene. */
const DRIFT = 0.84;
/** Where everything has arrived and the tiles are at full brightness. */
const ARRIVED = 0.82;
/** Scroll speed, px/s, under which the nav may condense in the still stretch of the scene. */
const CALM = 1200;

/** Beat 2 of the entrance: each letter of the highlighted word drops in with a small overshoot. */
const DROP = CustomEase.create("hwgd-drop", "0.2,1.5,0.4,1");
/** The period lands last, with a slightly bigger bounce. */
const DROP_LAST = CustomEase.create("hwgd-drop-last", "0.2,1.9,0.4,1");

/**
 * The opening: the class film full bleed, and the headline arriving once on load in three beats:
 * the plain words rise, "dragon." drops in letter by letter, then a gold brush stroke paints on
 * under it. The film buffers under the preloader on its first frame and starts as the wipe
 * begins.
 *
 * Then, from 768px with motion, the header pins for two screens of scrolling ("One foundation.
 * Five directions."): the film shrinks into a rounded tile in the upper right, four tiles fly in
 * from the edges and settle, the headline rises into the clear space between them, the tiles
 * brighten as their navy veils clear while a gold brush stroke paints on under "directions.", and
 * at the end the tiles drift apart. Transforms and opacity only, scrubbed, so it all reverses.
 * Below 768px or without motion the header is just the opening film; FoundationGrid follows it.
 */
export function Hero() {
  const root = useRef<HTMLElement>(null);
  const lenisRef = useLenisRef();
  /** Replays beat 2 on hover, once the entrance has finished. */
  const replay = useRef<() => void>(() => undefined);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      // The entrance, once, at every width.
      mm.add(MOTION, () => {
        document.documentElement.classList.add("anim");
        document.documentElement.classList.remove("pre");

        const letters = gsap.utils.toArray<HTMLElement>("h1 [data-letter]");
        const word = root.current?.querySelector<HTMLElement>("h1 [data-underline-word]");
        const stroke = root.current?.querySelector<SVGSVGElement>("h1 svg");
        const turn = (i: number) => (i % 2 ? 5 : -5);
        const drop = (distance: number, fade: boolean) => {
          const tl = gsap.timeline();
          letters.forEach((letter, i) => {
            const last = i === letters.length - 1;
            tl.fromTo(
              letter,
              { y: `${-distance * (last ? 1.15 : 1)}em`, rotate: turn(i) * (distance / 0.35), opacity: fade ? 0 : 1 },
              { y: 0, rotate: 0, opacity: 1, duration: last ? 0.52 : 0.42, ease: last ? DROP_LAST : DROP },
              i * 0.045,
            );
          });
          return tl;
        };

        let done = false;
        const intro = gsap
          .timeline({ paused: true, onComplete: () => void (done = true) })
          // Beat 1: "Raise a" rises word by word through their masks.
          .from("h1 [data-word]", { yPercent: 110, duration: 0.7, stagger: 0.06, ease: RISE }, 0)
          .from("[data-hero-body], [data-motto-support]", { opacity: 0, y: 24, duration: 0.8, ease: RISE, stagger: 0.08 }, 0.45)
          // Beat 2: "dragon." lands letter by letter.
          .add(drop(0.35, true), 0.55)
          // Beat 3: once the last letter has landed, the brush stroke paints on left to right, then
          // the word lifts once.
          .fromTo("h1 [data-underline-path]", { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.7, ease: BRUSH, autoRound: false }, ">")
          .to([word, stroke].filter(Boolean), { y: -4, duration: 0.15, ease: "power2.out", yoyo: true, repeat: 1 }, ">");

        let replaying: gsap.core.Timeline | null = null;
        replay.current = () => {
          if (!done || !matchMedia(FINE).matches || replaying?.isActive()) return;
          replaying = drop(0.175, false);
        };

        // Always open at the top, and hold the entrance until the tab is loaded and visible.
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
          // Arriving from another page on a section link: go there once the clock's pin is measured.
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
          // The preloader has already waited for the fonts.
          void preloaderDone().then(arm);
        } else {
          if (document.readyState === "complete") whenLoaded();
          else window.addEventListener("load", whenLoaded);
          fallback = window.setTimeout(arm, 3000);
        }
        document.addEventListener("visibilitychange", start);

        return () => {
          live = false;
          replay.current = () => undefined;
          window.clearTimeout(fallback);
          window.removeEventListener("load", whenLoaded);
          document.removeEventListener("visibilitychange", start);
          history.scrollRestoration = "auto";
        };
      });

      // "One foundation. Five directions.": pinned, desktop only.
      mm.add(PIN, () => {
        const header = root.current;
        const film = header?.querySelector<HTMLElement>("[data-film]");
        if (!header || !film) return;
        const vw = () => header.offsetWidth;
        const vh = () => header.offsetHeight;

        // The photo's resting tile: the header scaled by HERO_K from its top left corner, so one
        // uniform scale takes it there. The radius is divided by the scale, so it matches the
        // other tiles once scaled.
        const fit = () => {
          const W = vw() || 1;
          const H = vh() || 1;
          return { x: W * (1 - HERO_RIGHT - HERO_K), y: heroTop(H), s: HERO_K, r: TILE_RADIUS / HERO_K };
        };

        const tiles = gsap.utils.toArray<HTMLElement>("[data-scene-tile]", header);
        const veils = gsap.utils.toArray<HTMLElement>("[data-scene-veil]", header);
        const labels = gsap.utils.toArray<HTMLElement>("[data-scene-label]", header);
        const tileSlots = foundation.tiles.map((t) => SLOTS[t.slot]);
        // Off-screen start for each tile, past the edge it comes from (offsets ignore transforms).
        // The tile's frame (its link) fills its <li>, which holds its place in the header.
        const away = (el: HTMLElement, from: (typeof tileSlots)[number]["from"]) => {
          const box = el.closest("li") ?? el;
          const pad = 120;
          if (from === "left") return { x: -(box.offsetLeft + box.offsetWidth + pad), y: vh() * 0.06 };
          if (from === "right") return { x: vw() - box.offsetLeft + pad, y: vh() * 0.08 };
          if (from === "top") return { x: -vw() * 0.04, y: -(box.offsetTop + box.offsetHeight + pad) };
          return { x: vw() * 0.05, y: vh() - box.offsetTop + pad };
        };

        // Layer hints only while the scene is on screen.
        const layered = [film, ...tiles];
        const layers = (on: boolean) => gsap.set(layered, { willChange: on ? "transform" : "auto" });
        layers(true);

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: header,
            start: "top top",
            end: "+=200%",
            pin: true,
            scrub: 0.8,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onLeave: () => layers(false),
            onEnterBack: () => layers(true),
            onScrubComplete: () => phase(true),
          },
          onUpdate: () => phase(false),
        });
        // The nav reads this so it only changes shape while the photo is still. Read from the
        // smoothed timeline, not the scroll position: "rest" before it moves, "tile" in the still
        // stretch between its arrival and the drift (only at a calm speed, or once the scrub has
        // settled, so a fast flick cannot carry the nav's change into the drift), or past the end.
        function phase(settled: boolean) {
          const p = tl.progress();
          const still = p >= FILM_END + 0.02 && p <= DRIFT - 0.04;
          const calm = settled || Math.abs(tl.scrollTrigger?.getVelocity() ?? 0) < CALM;
          setHeroPhase(p <= 0.002 ? "rest" : p >= 0.999 || (still && calm) ? "tile" : "moving");
        }
        setHeroPhase("rest");

        // 1. The opening copy fades and rises out in the first fifth of the scene, while the photo
        // shrinks into its tile and its scrim clears.
        // (autoAlpha: once gone, its buttons must not sit over the tiles.)
        tl.to("[data-hero-copy]", { autoAlpha: 0, y: () => -vh() * 0.06, duration: 0.2 }, 0)
          .to("[data-film] [data-scrim]", { opacity: 0, duration: 0.2 }, 0)
          .fromTo("[data-film-veil]", { opacity: 0 }, { opacity: DIM, duration: FILM_END }, 0)
          .fromTo(
            film,
            { x: 0, y: 0, scale: 1, borderRadius: 0 },
            { x: () => fit().x, y: () => fit().y, scale: () => fit().s, borderRadius: () => fit().r, duration: FILM_END },
            0,
          );

        // Its label fades in as it lands.
        tl.fromTo("[data-film-label]", { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.06 }, FILM_END);

        // 2. The four tiles fly in from the edges, turning square as they land; each label follows.
        tiles.forEach((tile, i) => {
          const s = tileSlots[i];
          if (!s) return;
          const at = 0.1 + i * 0.06;
          tl.fromTo(
            tile,
            { x: () => away(tile, s.from).x, y: () => away(tile, s.from).y, rotate: s.turn },
            { x: 0, y: 0, rotate: 0, duration: 0.26 },
            at,
          );
          const label = labels[i];
          if (label) tl.fromTo(label, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.06 }, at + 0.22);
        });

        // 3. The headline rises into the clear space once the opening copy is gone.
        // y is explicit so a remount (React dev mode) cannot inherit a leftover pixel offset.
        tl.fromTo("[data-scene] [data-reveal-line]", { y: 0, yPercent: 118 }, { y: 0, yPercent: 0, stagger: 0.05, duration: 0.16 }, 0.24);
        tl.fromTo("[data-scene] [data-reveal-body]", { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.1 }, 0.4);

        // 4. The veils clear, and the brush stroke paints on under "directions." as they do.
        tl.fromTo(veils, { opacity: DIM }, { opacity: 0, duration: 0.38, immediateRender: false }, 0.44)
          .to("[data-film-veil]", { opacity: 0, duration: 0.38 }, 0.44)
          .fromTo("[data-scene] [data-underline-path]", { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.22, autoRound: false }, 0.6);

        // 5. The tiles drift apart at different speeds as the next section arrives.
        const end = DRIFT;
        tl.to(film, { x: () => fit().x + vw() * HERO_DRIFT[0], y: () => fit().y + vh() * HERO_DRIFT[1], duration: 0.16 }, end);
        tiles.forEach((tile, i) => {
          const d = tileSlots[i]?.drift ?? [0, 0];
          tl.to(tile, { x: () => vw() * d[0], y: () => vh() * d[1], duration: 0.16 }, end);
        });
        // The labels are gone before the tiles have moved far enough to cross them.
        tl.to("[data-scene-label], [data-film-label]", { opacity: 0, duration: 0.03 }, end - 0.015);
        tl.to("[data-scene-copy]", { y: () => -vh() * 0.04, duration: 0.16 }, end);

        // Measured again once the film has loaded (fonts are handled by MeasureScenes). Safe mode:
        // if the page is moving, it waits until the scroll has stopped.
        const video = film.querySelector("video");
        const remeasure = () => void ScrollTrigger.refresh(true);
        if (video && video.readyState < 2) video.addEventListener("loadeddata", remeasure, { once: true });

        // Tabbing to a tile while the scene is not at rest brings it there.
        const onFocus = (e: FocusEvent) => {
          const st = tl.scrollTrigger;
          const link = e.target as HTMLElement;
          if (!st || !link.matches("[data-scene] a:focus-visible")) return;
          if (tl.progress() >= ARRIVED && tl.progress() <= DRIFT) return;
          const y = st.start + (st.end - st.start) * ARRIVED;
          if (lenisRef?.current) lenisRef.current.scrollTo(y, { duration: 0.9 });
          else window.scrollTo(0, y);
        };
        header.addEventListener("focusin", onFocus);

        return () => {
          video?.removeEventListener("loadeddata", remeasure);
          header.removeEventListener("focusin", onFocus);
          setHeroPhase(null);
          gsap.set(film, { clearProps: "transform,borderRadius,willChange" });
          gsap.set(tiles, { clearProps: "willChange" });
        };
      });
    },
    { scope: root },
  );

  return (
    <header
      ref={root}
      id="top"
      data-dark
      data-scene-root
      // clip, not hidden: focusing a tile parked off screen must not scroll the header sideways.
      className="relative h-screen min-h-[560px] overflow-hidden bg-navy text-white supports-[overflow:clip]:overflow-clip"
    >
      {/* The film: one element from full bleed to its tile. Transforms on this wrapper only; the
          video inside is never touched. It starts as the preloader's wipe begins. Its scrim (navy
          under the copy and the nav) fades out as the scene starts. */}
      <div data-film className="absolute inset-0 z-[2] origin-top-left overflow-hidden bg-navy">
        <LoopVideo film="class" priority waitForPreloader scrim="hero" className="absolute inset-0" />
        <div data-film-veil aria-hidden="true" className="absolute inset-0 bg-navy opacity-0 [will-change:opacity]" />
      </div>

      <div data-hero-copy className="hero-copy absolute inset-x-gutter bottom-[5vh] z-[3] text-white md:bottom-[8vh]">
        <div data-intro>
          <Motto size="lg" onHighlightEnter={() => replay.current()} />
        </div>
        <p data-intro data-hero-body className="mt-[max(2.6vh,18px)] max-w-[460px] text-[17px] font-medium leading-[1.45]">
          {hero.body}
        </p>
        <div data-intro data-hero-body className="mt-[max(2.8vh,20px)] flex flex-wrap gap-3">
          <ButtonLink link={hero.primary} />
          <ButtonLink link={hero.secondary} tone="ghost" />
        </div>
        <p data-intro data-hero-body className="mt-4 text-[14px] font-medium text-white/85">
          {hero.note}
        </p>
      </div>

      {/* The scene: from 768px with motion. After the film in reading order; the film stays on top
          (z-index) until it has shrunk into its tile. Otherwise FoundationGrid carries the same content. */}
      <div data-scene className="absolute inset-0 hidden anim:md:block">
        {/* Over the tiles in the clear space between them; never in the way of a click. */}
        <div className="pointer-events-none absolute inset-x-0 top-[55%] z-[1] -translate-y-1/2">
          <div data-scene-copy className="flex flex-col items-center text-center">
            <RevealHeadline className="whitespace-nowrap text-[min(6vw,11vh)]" />
            <p data-reveal-body className="mt-[clamp(26px,4.6vh,48px)] max-w-[40vw] [text-wrap:balance] text-[clamp(15px,1.3vw,20px)] leading-[1.45] text-white/80">
              {foundation.line}
            </p>
          </div>
        </div>

        <p data-film-label className={HERO_SLOT.label}>
          <DirectionName tile={foundation.heroTile} />
        </p>

        <ul className="directions">
          {foundation.tiles.map((tile) => (
            <li key={tile.label} className={`absolute ${SLOTS[tile.slot].className}`}>
              <DirectionLink tile={tile} className="absolute inset-0 block [border-radius:inherit]">
                <span data-scene-tile className="absolute inset-0 block overflow-hidden bg-navy-soft [border-radius:inherit]">
                  <Clip {...tileMedia(tile)} eager />
                  <span data-scene-veil aria-hidden="true" className="absolute inset-0 bg-navy [will-change:opacity]" style={{ opacity: DIM }} />
                  <span aria-hidden="true" className="direction-dim" />
                </span>
                <span data-scene-label className={`absolute whitespace-nowrap ${SLOTS[tile.slot].label}`}>
                  <DirectionName tile={tile} />
                </span>
              </DirectionLink>
            </li>
          ))}
        </ul>
      </div>
    </header>
  );
}
