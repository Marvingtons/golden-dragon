"use client";

import { useRef } from "react";
import { ButtonLink } from "@/components/ButtonLink";
import { Clip } from "@/components/Clip";
import { HeroUnderline } from "@/components/gold/HeroUnderline";
import { Photo } from "@/components/Photo";
import { useLenisRef } from "@/components/SmoothScroll";
import { hero } from "@/content/site";
import { BRUSH, CustomEase, FINE, gsap, MOTION, PIN, RISE, ScrollTrigger, useGSAP } from "@/lib/motion";
import { setHeroPhase } from "@/lib/nav-gate";
import { isPreloading, preloaderDone } from "@/lib/preloader";

type Slot = (typeof hero.tiles)[number]["slot"];

/**
 * Where each tile rests on desktop, in screen units so the clear space for the headline holds at
 * every desktop size, and where it flies in from: `from` is the screen edge and `turn` the
 * rotation it settles out of. `drift` is how far it moves outward as the scene ends, in screens.
 * The tops stay clear of the nav pill (it ends 72px down).
 */
const SLOTS: Record<Slot, { className: string; from: "left" | "right" | "top" | "bottom"; turn: number; drift: [number, number] }> = {
  "upper-left": { className: "left-[5vw] top-[max(14vh,108px)] h-[26vh] w-[16vw] rounded-photo", from: "left", turn: -9, drift: [-0.06, -0.12] },
  circle: { className: "left-[31vw] top-[max(11vh,100px)] size-[22vh] rounded-full", from: "top", turn: 8, drift: [-0.01, -0.26] },
  "lower-left": { className: "bottom-[10vh] left-[10vw] h-[25vh] w-[17vw] rounded-photo", from: "bottom", turn: 7, drift: [-0.08, 0.16] },
  "lower-right": { className: "bottom-[8vh] right-[9vw] h-[27vh] w-[16vw] rounded-photo", from: "right", turn: -6, drift: [0.05, 0.24] },
};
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
/** Scroll speed, px/s, under which the nav may condense in the still stretch of the scene. */
const CALM = 1200;

/** Beat 2 of the entrance: each letter of the highlighted word drops in with a small overshoot. */
const DROP = CustomEase.create("hwgd-drop", "0.2,1.5,0.4,1");
/** The period lands last, with a slightly bigger bounce. */
const DROP_LAST = CustomEase.create("hwgd-drop-last", "0.2,1.9,0.4,1");

/** "After school, brighter." with each line in a mask and a gold brush stroke under the highlighted word. */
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
      <HeroUnderline stroke={2} />
    </h2>
  );
}

/**
 * The hero headline, split for its entrance: every word but the highlighted one rises through its
 * own mask; the highlighted word is split into letters that drop in from above. The split is in
 * the server markup, so the heading has its final size from the first paint. Screen readers get
 * the whole line from aria-label.
 */
function HeroHeadline({ onHighlightEnter }: { onHighlightEnter: () => void }) {
  const label = hero.headline.join(" ");
  return (
    <h1 data-intro aria-label={label} className="relative text-[clamp(44px,8.2vw,150px)] tracking-[-.045em]">
      {hero.headline.map((line) => (
        <span key={line} aria-hidden="true" className="block">
          {line.split(" ").map((word, i) => (
            <span key={`${word}-${i}`}>
              {i > 0 && " "}
              {word === hero.highlight ? (
                <span
                  data-underline-word
                  onPointerEnter={(e) => e.pointerType === "mouse" && onHighlightEnter()}
                  className="-mb-[.1em] inline-block pb-[.1em] align-top"
                >
                  {[...word].map((ch, j) => (
                    <span key={j} data-letter className="inline-block">
                      {ch}
                    </span>
                  ))}
                </span>
              ) : (
                <span className="-mb-[.1em] inline-block overflow-hidden pb-[.1em] align-top">
                  <span data-word className="inline-block">
                    {word}
                  </span>
                </span>
              )}
            </span>
          ))}
        </span>
      ))}
      {/* Outside the word masks, so the stroke can sit below the descenders. */}
      <HeroUnderline stroke={1} />
    </h1>
  );
}

/**
 * The opening. The headline arrives once on load in three beats: the plain words rise, "happy."
 * drops in letter by letter, then a gold brush stroke paints on under it. Then, from 768px with motion, the
 * header pins for two screens of scrolling ("After school, brighter."): the photo shrinks into a
 * rounded tile in the upper right, four clip tiles fly in from the edges and settle, the headline
 * rises into the clear space between them, the tiles brighten as their navy veils clear while a
 * gold brush stroke paints on under "brighter.", and at the end the tiles drift apart. Transforms and opacity
 * only, scrubbed, so it all reverses. Below 768px or without motion the header is just the
 * opening photo; BrighterGrid follows it.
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
          // Beat 1: "Busy, safe" and "and" rise word by word through their masks.
          .from("h1 [data-word]", { yPercent: 110, duration: 0.7, stagger: 0.06, ease: RISE }, 0)
          .from("[data-hero-body]", { opacity: 0, y: 24, duration: 0.8, ease: RISE, stagger: 0.08 }, 0.45)
          // Beat 2: "happy." lands letter by letter.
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
          replay.current = () => undefined;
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
        tl.to("[data-hero-copy]", { opacity: 0, y: () => -vh() * 0.06, duration: 0.2 }, 0)
          .to("[data-hero-shade]", { opacity: 0, duration: 0.2 }, 0)
          .fromTo("[data-film-veil]", { opacity: 0 }, { opacity: DIM, duration: FILM_END }, 0)
          .fromTo(
            film,
            { x: 0, y: 0, scale: 1, borderRadius: 0 },
            { x: () => fit().x, y: () => fit().y, scale: () => fit().s, borderRadius: () => fit().r, duration: FILM_END },
            0,
          );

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

        // 4. The veils clear, and the brush stroke paints on under "brighter." as they do.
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
        tl.to("[data-scene-label]", { opacity: 0, duration: 0.08 }, end);
        tl.to("[data-scene] h2", { y: () => -vh() * 0.04, duration: 0.16 }, end);

        // Measure against final layout: once the photo has decoded (fonts are handled by
        // MeasureScenes).
        let live = true;
        const img = film.querySelector("img");
        if (img) void img.decode().then(() => live && ScrollTrigger.refresh(), () => undefined);

        return () => {
          live = false;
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
      className="relative h-screen min-h-[560px] overflow-hidden bg-navy text-white"
    >
      {/* The photo: one element from full bleed to its tile. Transforms only. */}
      <div data-film className="absolute inset-0 z-[2] origin-top-left overflow-hidden">
        <Photo photo={hero.photo} className="absolute inset-0" />
        {/* Navy scrims under the copy and the nav. They leave the right half (and the faces) clear. */}
        <div data-hero-shade aria-hidden="true" className="hero-scrim absolute inset-0 [will-change:opacity]" />
        <div data-film-veil aria-hidden="true" className="absolute inset-0 bg-navy opacity-0 [will-change:opacity]" />
      </div>

      <div data-hero-copy className="absolute inset-x-gutter bottom-[8vh] z-[3] text-white">
        <HeroHeadline onHighlightEnter={() => replay.current()} />
        <p data-intro data-hero-body className="mt-[max(4.5vh,40px)] max-w-[440px] text-[17px] font-medium leading-[1.45]">
          {hero.body}
        </p>
        <div data-intro data-hero-body className="mt-[3.5vh]">
          <ButtonLink link={hero.tour} />
        </div>
      </div>

      {/* The scene: from 768px with motion. After the film in reading order; the film stays on top
          (z-index) until it has shrunk into its tile. Under 768px, BrighterGrid carries the same content. */}
      <div data-scene className="absolute inset-0 hidden anim:md:block">
        {hero.tiles.map((tile) => (
          <figure key={tile.label} className={`absolute m-0 ${SLOTS[tile.slot].className}`}>
            <div data-scene-tile className="absolute inset-0 overflow-hidden bg-navy-soft [border-radius:inherit]">
              <Clip src={tile.clip} eager />
              <div data-scene-veil aria-hidden="true" className="absolute inset-0 bg-navy [will-change:opacity]" style={{ opacity: DIM }} />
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
