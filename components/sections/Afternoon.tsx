"use client";

import { useRef } from "react";
import { ButtonLink } from "@/components/ButtonLink";
import { Lines } from "@/components/Lines";
import { LoopVideo, holdFilm } from "@/components/media/LoopVideo";
import { Photo } from "@/components/Photo";
import { useLenisRef } from "@/components/SmoothScroll";
import { afternoon, fullPhoto } from "@/content/site";
import { gsap, IRIS, MOTION, RISE, useGSAP } from "@/lib/motion";
import { Dial, FIRST, fraction, LAST, PARTS, paintOffset, Seal, STOPS, timeLabel, A0, SWEEP } from "./Dial";

/**
 * The scene's beats, as fractions of its scroll. The photo closes into the dial's center between
 * CLOSE[0] and CLOSE[1]; the clock runs 2:30 to 6:00 between CLOCK[0] and CLOCK[1]; 6:00 has its
 * moment, then the finale takes the last 10%.
 */
const CLOSE = [0.09, 0.24] as const;
const CLOCK = [0.27, 0.82] as const;
const FINALE = 0.9;
/** Screens of scrolling the pin holds for: wide, and below 820px. */
const LENGTH = { wide: 5.4, narrow: 3.8 };
const NARROW = "(max-width: 820px)";

/** Scene progress at a time of the afternoon. */
const atTime = (min: number) => CLOCK[0] + fraction(min) * (CLOCK[1] - CLOCK[0]);

/** One digit of the readout: a strip of 0 to 9 behind a one-line window. */
function Digit() {
  return (
    <span className="digit">
      <span data-digit>
        {Array.from({ length: 10 }, (_, d) => (
          <b key={d}>{d}</b>
        ))}
      </span>
    </span>
  );
}

/**
 * The stage performance with the headline over it. In the scene (`film`) it is the show film, a
 * full-width cinematic band: the faces fill its lower half, so the copy sits top left over a side
 * scrim. Without motion it stays the still photo.
 */
function Band({ film = false }: { film?: boolean }) {
  if (film)
    return (
      <>
        {/* Scaled and clipped by the scene: the wrappers move, never the video. */}
        <div data-band-photo className="absolute inset-0">
          <LoopVideo film="show" scrim="band" className="absolute inset-0" />
        </div>
        <div data-band-copy className="absolute inset-x-gutter top-[max(13vh,104px)] text-white">
          <p className="lab mb-[2.4vh] text-gold-hi">{fullPhoto.kicker}</p>
          <h2 className="max-w-[9em] text-[clamp(40px,7vw,112px)]">
            <Lines lines={fullPhoto.title} />
          </h2>
        </div>
      </>
    );
  return (
    <>
      <div data-band-photo className="absolute inset-0">
        {/* Taller than the screen and anchored to the bottom: the front row's faces sit above the
            headline at every width. */}
        <Photo photo={fullPhoto.photo} className="absolute inset-x-0 bottom-0 top-[-30%]" />
      </div>
      {/* Navy from the bottom left, under the headline, clear of the faces. */}
      <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(to_top_right,rgba(14,23,48,.88),rgba(14,23,48,.2)_50%,rgba(14,23,48,0)_70%)]" />
      <div data-band-copy className="absolute inset-x-gutter bottom-[11vh] text-white">
        <p className="lab mb-[2.4vh] text-gold-hi">{fullPhoto.kicker}</p>
        <h2 className="max-w-[9em] text-[clamp(40px,7vw,112px)]">
          <Lines lines={fullPhoto.title} />
        </h2>
      </div>
    </>
  );
}

/**
 * "Where the afternoon happens." and the afternoon clock, one pinned scene with motion at every
 * width. The photo fills the screen, then closes into a circle that lands as the dial's center
 * disc while the dial and the readout arrive around it. Then the afternoon runs from 2:30 to
 * 6:00: a brushed gold ring is painted on, each stop's medallion is stamped with its red seal as
 * it is reached, its photo opens in the center, the time rolls and the card beside it changes.
 * Finally the center becomes the HWGD mark. One scrubbed timeline, so it all reverses.
 *
 * Without motion: the photo as a plain section, then the stops as a list beside the finished dial.
 */
export function Afternoon() {
  const root = useRef<HTMLDivElement>(null);
  const scene = useRef<HTMLElement>(null);
  const lenisRef = useLenisRef();
  /** Scrolls to a stop (or past the last one to the finale). Set while the scene runs. */
  const goto = useRef<(i: number) => void>(() => undefined);

  useGSAP(
    () => {
      gsap.matchMedia().add({ motion: MOTION, narrow: NARROW }, (context) => {
        const { motion, narrow } = context.conditions as { motion: boolean; narrow: boolean };
        const el = scene.current;
        if (!motion || !el) return;
        const q = <E extends Element>(s: string) => el.querySelector<E>(s);
        const qa = <E extends Element>(s: string) => gsap.utils.toArray<E>(s, el);
        const band = q<HTMLElement>("[data-band]");
        const bandPhoto = q<HTMLElement>("[data-band-photo]");
        const bandCopy = q<HTMLElement>("[data-band-copy]");
        const disc = q<HTMLElement>("[data-disc]");
        const paint = q<SVGCircleElement>("[data-paint]");
        const arm = q<HTMLElement>("[data-tip-arm]");
        const cap = q<HTMLElement>("[data-cap]");
        const fin = q<HTMLElement>("[data-fin]");
        const side = q<HTMLElement>("[data-side]");
        const dusk = q<HTMLElement>("[data-dusk]");
        if (!band || !bandPhoto || !bandCopy || !disc || !paint || !arm || !cap || !fin || !side || !dusk) return;
        const ring = q("[data-ring]");
        const meds = qa<HTMLElement>("[data-med]");
        const layers = qa<HTMLElement>("[data-layer]");
        const clips = layers.map((l) => l.querySelector<HTMLVideoElement>("video"));
        const cards = qa<HTMLElement>("[data-card]");
        const fills = qa<HTMLElement>("[data-fill]");
        const digits = qa<HTMLElement>("[data-digit]");

        // Starting state: nothing reached, ring unpainted, the disc empty.
        meds.forEach((m) => m.setAttribute("data-state", "idle"));
        gsap.set(paint, { strokeDashoffset: paintOffset(0) });
        gsap.set(layers, { clipPath: "circle(0% at 50% 50%)" });
        gsap.set(fin, { opacity: 0 });
        gsap.set(fin.firstElementChild, { scale: 0.92 });
        gsap.set([ring, cap, ...meds], { opacity: 0 });
        gsap.set(fills, { scaleX: 0 });
        gsap.set(side, { opacity: 0, x: 36 });
        gsap.set(dusk, { opacity: 0 });

        // Where the photo lands: the disc's center and radius, in the scene's coordinates.
        const target = () => {
          const s = el.getBoundingClientRect();
          const d = disc.getBoundingClientRect();
          const x = d.left - s.left + d.width / 2;
          const y = d.top - s.top + d.height / 2;
          const cover = Math.hypot(Math.max(x, s.width - x), Math.max(y, s.height - y)) + 30;
          return { x, y, r: d.width / 2, cover };
        };

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: el,
            start: "top top",
            end: () => `+=${window.innerHeight * (narrow ? LENGTH.narrow : LENGTH.wide)}`,
            pin: true,
            // Explicit: ScrollTrigger turns pin spacing off by default inside a flex parent.
            pinSpacing: true,
            scrub: 0.8,
            invalidateOnRefresh: true,
            onToggle: (self) => playClip(self.isActive ? current : -1),
          },
          onUpdate: () => update(tl.progress()),
        });

        // 1. The photo closes into a circle onto the disc, settling from 1.12 scale; the headline
        // fades and rises out first.
        tl.fromTo(
          band,
          { clipPath: () => { const t = target(); return `circle(${t.cover}px at ${t.x}px ${t.y}px)`; } },
          { clipPath: () => { const t = target(); return `circle(${t.r}px at ${t.x}px ${t.y}px)`; }, duration: CLOSE[1] - CLOSE[0], ease: "power3.inOut" },
          CLOSE[0],
        )
          .fromTo(bandPhoto, { scale: 1.12 }, { scale: 1, duration: CLOSE[1] }, 0)
          .to(bandCopy, { opacity: 0, y: -30, duration: 0.06 }, 0.03)
          // 2. The dial and the readout arrive around the landing spot.
          .to([ring, cap, ...meds], { opacity: 1, duration: 0.06 }, CLOSE[1] - 0.06)
          .to(side, { opacity: 1, x: 0, duration: 0.09, ease: "power2.out" }, CLOSE[1] - 0.08)
          // 3. Handoff: the film cross-fades to the first stop's media in the disc. Opacity, never
          // visibility: a hidden video is paused by the browser. The film is paused (holdFilm)
          // while the band is gone, and the band stops catching clicks.
          .to(band, { opacity: 0, duration: 0.035 }, CLOSE[1])
          .set(band, { pointerEvents: "none" }, CLOSE[1] + 0.035);

        // 4. The afternoon: the ring is painted, the tip rides its leading end, the dusk rises.
        const run = CLOCK[1] - CLOCK[0];
        tl.fromTo(paint, { strokeDashoffset: paintOffset(0) }, { strokeDashoffset: paintOffset(1), duration: run, autoRound: false }, CLOCK[0])
          .fromTo(arm, { rotate: A0 + 90 }, { rotate: A0 + SWEEP + 90, duration: run }, CLOCK[0])
          .to(arm, { opacity: 1, duration: 0.02 }, CLOSE[1])
          .to(arm, { opacity: 0, duration: 0.02 }, FINALE - 0.02)
          .to(dusk, { opacity: 1, duration: run }, CLOCK[0]);
        // Each segment fills from its stop to the next; the last one as 6:00 is reached.
        fills.forEach((fill, i) => {
          const from = atTime(STOPS[i] ?? FIRST);
          const to = i < STOPS.length - 1 ? atTime(STOPS[i + 1] ?? LAST) : from + 0.012;
          tl.to(fill, { scaleX: 1, duration: to - from }, from);
        });
        // 5. The finale: the disc becomes the HWGD mark, as the preloader's closed ring.
        tl.to(fin, { opacity: 1, duration: 0.03 }, FINALE)
          .to(fin.firstElementChild, { scale: 1, duration: 0.05, ease: "back.out(2)" }, FINALE)
          .set({}, {}, 1);

        // Discrete beats, driven from the scroll position: the stop, the time, the card.
        let current = -2;
        let card = -1;
        let tip = 0;
        const shownDigits = [-1, -1, -1];
        const setDigit = (slot: number, n: number) => {
          if (shownDigits[slot] === n) return;
          shownDigits[slot] = n;
          const strip = digits[slot];
          if (strip) strip.style.transform = `translateY(${-n}em)`;
        };
        function playClip(i: number) {
          clips.forEach((v, n) => {
            if (!v) return;
            if (n === i && !document.hidden) void v.play().catch(() => undefined);
            else v.pause();
          });
        }
        const showStop = (i: number, p: number) => {
          // The new media opens as a circle from the disc's edge nearest its medallion.
          if (i >= 0) {
            const layer = layers[i];
            const media = layer?.firstElementChild;
            if (layer && media) {
              const o = `${layer.style.getPropertyValue("--ox")} ${layer.style.getPropertyValue("--oy")}`;
              gsap.set(layer, { zIndex: 2 + (tip += 1) });
              gsap.fromTo(layer, { clipPath: `circle(0% at ${o})` }, { clipPath: `circle(150% at ${o})`, duration: 0.9, ease: IRIS, overwrite: true });
              gsap.fromTo(media, { scale: 1.12 }, { scale: 1, duration: 1.4, ease: RISE, overwrite: true });
            }
          } else {
            gsap.set(layers, { clipPath: "circle(0% at 50% 50%)" });
          }
          // The cap tips and settles each time a stop is reached.
          if (p > CLOSE[1])
            gsap.fromTo(cap, { rotate: tip % 2 ? 9 : -9 }, { rotate: 0, duration: 0.5, ease: "back.out(3)", overwrite: true });
          playClip(i);
        };

        let bandGone = false;
        function update(p: number) {
          const gone = p >= CLOSE[1] + 0.035;
          if (gone !== bandGone) {
            bandGone = gone;
            holdFilm(band, gone);
          }
          const f = Math.min(1, Math.max(0, (p - CLOCK[0]) / (CLOCK[1] - CLOCK[0])));
          const min = Math.round(FIRST + f * (LAST - FIRST));
          const h = Math.floor(min / 60) % 12 || 12;
          setDigit(0, h % 10);
          setDigit(1, Math.floor((min % 60) / 10));
          setDigit(2, min % 10);

          const done = p >= FINALE;
          let stop = -1;
          if (p >= CLOSE[1]) STOPS.forEach((s, i) => void (FIRST + f * (LAST - FIRST) >= s - 1.5 && (stop = i)));
          if (stop !== current) {
            current = stop;
            showStop(stop, p);
          }
          meds.forEach((m, i) => m.setAttribute("data-state", i <= stop ? (i === stop && !done ? "act" : "got") : "idle"));
          const c = done ? cards.length - 1 : Math.max(stop, 0);
          if (c !== card) {
            card = c;
            cards.forEach((el, i) => {
              el.toggleAttribute("data-on", i === c);
              el.inert = i !== c;
            });
          }
        }
        update(0);

        goto.current = (i: number) => {
          const st = tl.scrollTrigger;
          if (!st) return;
          const p = i >= STOPS.length ? (FINALE + 1) / 2 : atTime(STOPS[i] ?? FIRST) + 0.006;
          const y = st.start + p * (st.end - st.start);
          const lenis = lenisRef?.current;
          if (lenis) lenis.scrollTo(y, { duration: 1.2 });
          else window.scrollTo({ top: y, behavior: "smooth" });
        };

        return () => {
          goto.current = () => undefined;
          playClip(-1);
          holdFilm(band, false);
          meds.forEach((m) => m.setAttribute("data-state", "got"));
          cards.forEach((el, i) => {
            el.toggleAttribute("data-on", i === cards.length - 1);
            el.inert = i !== cards.length - 1;
          });
          digits.forEach((d) => (d.style.transform = ""));
          // Only what GSAP set: the medallions' positions and the layers' origins are React's.
          gsap.set([band, bandPhoto, bandCopy, layers, layers.map((l) => l.firstElementChild), fin, fin.firstElementChild, ring, cap, meds, fills, side, dusk, arm], {
            clearProps: "opacity,visibility,transform,clipPath,zIndex,pointerEvents",
          });
          gsap.set(paint, { strokeDashoffset: paintOffset(1) });
        };
      });
    },
    { scope: root },
  );

  return (
    <div id="afternoon" ref={root} className="scroll-mt-0">
      {/* The pinned scene: with motion, at every width. */}
      <section
        ref={scene}
        data-dark
        aria-labelledby="afternoon-title"
        className="afternoon-scene relative hidden h-[100svh] min-h-[560px] overflow-hidden bg-navy text-white anim:block"
      >
        <div data-dusk aria-hidden="true" className="afternoon-dusk absolute inset-0" />

        <Dial onPick={(i) => goto.current(i)} />

        <div className="afternoon-side">
          <div data-side>
            <h2 id="afternoon-title" className="font-body text-[15px] font-medium tracking-normal text-white/55">
              {afternoon.title}
            </h2>
            <p className="lab mt-2 text-gold-hi">{afternoon.kicker}</p>
            {/* The time, for sight only: each stop's time is in its card's screen-reader text. */}
            <div
              aria-hidden="true"
              className="my-[2.4vh] flex items-baseline font-display text-[clamp(64px,9.6vw,156px)] font-medium leading-none tracking-[-.04em] [font-variant-numeric:tabular-nums] max-[820px]:my-[1.4vh] max-[820px]:text-[17vw]"
            >
              <Digit />
              <span>:</span>
              <Digit />
              <Digit />
              <small className="ml-[.6em] font-body text-[.17em] font-bold tracking-[.2em] text-[#aeb8d2]">PM</small>
            </div>
            <div className="grid min-h-[11.5em] max-[820px]:min-h-[10.5em]">
              {PARTS.map((part, i) => (
                // Read once, in order, from the list at the end of the scene.
                <div key={part.title} data-card aria-hidden="true" className="stop-card">
                  <div className="flex items-center gap-3.5">
                    <Seal part={part} />
                    <p className="font-display text-[clamp(26px,3.2vw,50px)] font-medium leading-[.95] tracking-[-.035em]">{part.title}</p>
                  </div>
                  <p className="mt-3 max-w-[26em] text-[17px] leading-[1.5] text-white/80 max-[820px]:mt-2 max-[820px]:text-[15px]">
                    {part.body}
                  </p>
                </div>
              ))}
              <div data-card data-on className="stop-card">
                <h3 className="text-[clamp(26px,3.2vw,50px)]">{afternoon.finale.title}</h3>
                <p className="mt-3 max-w-[26em] text-[17px] leading-[1.5] text-white/80 max-[820px]:mt-2 max-[820px]:text-[15px]">
                  {afternoon.finale.body}
                </p>
                <div className="mt-5">
                  <ButtonLink link={afternoon.finale.tour} size="sm" />
                </div>
              </div>
            </div>
            {/* Mouse shortcut to each stop; the medallions are the keyboard's way in. */}
            <div aria-hidden="true" className="mt-[2vh] flex gap-1.5">
              {PARTS.map((part, i) => (
                <div
                  key={part.title}
                  onClick={() => goto.current(i)}
                  className="relative h-3 flex-1 cursor-pointer py-[4.5px]"
                >
                  <span className="relative block h-[3px] overflow-hidden rounded-full bg-white/[.16]">
                    <span data-fill className="absolute inset-0 origin-left bg-gold" />
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div data-band className="absolute inset-0 bg-navy">
          <Band film />
        </div>

        <ol className="sr-only">
          {PARTS.map((part, i) => (
            <li key={part.title}>
              {timeLabel(STOPS[i] ?? FIRST)}. {part.title}. {part.body}
            </li>
          ))}
        </ol>
      </section>

      {/* Without motion: the photo, then the stops as a list beside the finished dial. */}
      <div className="anim:hidden">
        <section aria-label={fullPhoto.ariaLabel} data-dark className="relative h-[80vh] min-h-[480px] overflow-hidden bg-navy">
          <Band />
        </section>
        <section data-dark aria-labelledby="afternoon-list-title" className="bg-navy px-gutter py-[12vh] text-white">
          <h2 id="afternoon-list-title" className="text-[clamp(34px,4.4vw,80px)]">
            {afternoon.title}
          </h2>
          <div className="mt-[6vh] grid items-start gap-[8vh] md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:gap-[6vw]">
            <Dial className="mx-auto w-full max-w-[520px]" />
            <ol className="grid gap-6">
              {PARTS.map((part, i) => (
                <li key={part.title} className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-5">
                  <span className="relative block size-[clamp(72px,8vw,104px)]">
                    <Photo photo={{ ...part.photo, alt: "", sizes: "104px" }} className="absolute inset-0 rounded-full" />
                    <Seal part={part} className="absolute -bottom-[6%] -right-[10%] w-[44%] -rotate-[8deg]" />
                  </span>
                  <span>
                    <span className="lab block text-gold">{timeLabel(STOPS[i] ?? FIRST)}</span>
                    <span className="mt-1 block font-display text-[clamp(24px,2.2vw,38px)] font-medium leading-[1] tracking-[-.03em]">
                      {part.title}
                    </span>
                    <span className="mt-2 block max-w-[44ch] text-[16px] text-white/80">{part.body}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </div>
    </div>
  );
}
