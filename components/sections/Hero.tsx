"use client";

import { useRef } from "react";
import { ButtonLink } from "@/components/ButtonLink";
import { HeroUnderline } from "@/components/gold/HeroUnderline";
import { LoopVideo } from "@/components/media/LoopVideo";
import { useLenisRef } from "@/components/SmoothScroll";
import { hero } from "@/content/site";
import { BRUSH, CustomEase, FINE, gsap, MOTION, RISE, ScrollTrigger, useGSAP } from "@/lib/motion";
import { isPreloading, preloaderDone } from "@/lib/preloader";

/** Beat 2 of the entrance: each letter of the highlighted word drops in with a small overshoot. */
const DROP = CustomEase.create("hwgd-drop", "0.2,1.5,0.4,1");
/** The period lands last, with a slightly bigger bounce. */
const DROP_LAST = CustomEase.create("hwgd-drop-last", "0.2,1.9,0.4,1");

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
 * The opening: the class film full bleed, and the headline arriving once on load in three beats:
 * the plain words rise, "happy." drops in letter by letter, then a gold brush stroke paints on
 * under it. The film buffers under the preloader on its first frame and starts as the wipe
 * begins. Nothing pins.
 */
export function Hero() {
  const root = useRef<HTMLElement>(null);
  const lenisRef = useLenisRef();
  /** Replays beat 2 on hover, once the entrance has finished. */
  const replay = useRef<() => void>(() => undefined);

  useGSAP(
    () => {
      // The entrance, once, at every width.
      gsap.matchMedia().add(MOTION, () => {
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
      <LoopVideo film="class" priority waitForPreloader scrim="hero" className="absolute inset-0" />

      <div className="absolute inset-x-gutter bottom-[8vh] z-[3] text-white">
        <HeroHeadline onHighlightEnter={() => replay.current()} />
        <p data-intro data-hero-body className="mt-[max(4.5vh,40px)] max-w-[440px] text-[17px] font-medium leading-[1.45]">
          {hero.body}
        </p>
        <div data-intro data-hero-body className="mt-[3.5vh]">
          <ButtonLink link={hero.tour} />
        </div>
      </div>
    </header>
  );
}
