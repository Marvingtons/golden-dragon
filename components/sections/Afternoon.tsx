"use client";

import { useEffect, useRef, useState } from "react";
import { CircleReveal } from "@/components/gold/CircleReveal";
import { drawRing, Ring } from "@/components/gold/Ring";
import { Lines } from "@/components/Lines";
import { Photo } from "@/components/Photo";
import { afternoon } from "@/content/site";
import { CLOCK, gsap, motionOK, RISE, useGSAP } from "@/lib/motion";

/** "14:30" to minutes after midnight. */
const toMinutes = (t: string) => {
  const [h = 0, m = 0] = t.split(":").map(Number);
  return h * 60 + m;
};
/** Minutes after midnight to "2:30 PM". */
const label = (min: number) => {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
};

const STOPS = afternoon.times.map(toMinutes);
const FIRST = STOPS[0] ?? 0;
const LAST = STOPS[STOPS.length - 1] ?? FIRST;
const SPAN = Math.max(1, LAST - FIRST);
/** Where along the afternoon a stop falls, 0 to 1. */
const fraction = (min: number) => (min - FIRST) / SPAN;

/** The pinned scroll runs this many screens. */
const LENGTH = "+=300%";
/** The clock holds at the first time for the first 3% of the scroll and at 6:00 for the last 10%. */
const RUN = [0.03, 0.9] as const;

/** One digit of the readout: a column of 0 to 9 behind a one-line mask. */
function Digit({ col }: { col: (el: HTMLSpanElement | null) => void }) {
  return (
    <span className="inline-block h-[1em] overflow-hidden">
      <span ref={col} className="block">
        {Array.from({ length: 10 }, (_, d) => (
          <span key={d} className="block h-[1em]">
            {d}
          </span>
        ))}
      </span>
    </span>
  );
}

/**
 * The afternoon clock. From 768px with motion, the section pins for three screens of scrolling:
 * a digital time readout rolls from the first stop to the last inside a gold ring that fills
 * across the same range, and each stop's photo opens over the last through a circle, with its
 * title and copy beside it. Scrubbed, so it all reverses. Below 768px, or without motion, the
 * stops are stacked cards, each with a small ring showing how far through the afternoon it is.
 */
export function Afternoon() {
  const root = useRef<HTMLElement>(null);
  const ring = useRef<SVGCircleElement>(null);
  const cols = useRef<(HTMLSpanElement | null)[]>([]);
  const texts = useRef<(HTMLDivElement | null)[]>([]);
  const [active, setActive] = useState(0);
  const parts = afternoon.parts.slice(0, STOPS.length);

  useGSAP(
    () => {
      gsap.matchMedia().add(CLOCK, () => {
        const shown = [-1, -1, -1];
        const roll = (slot: number, digit: number) => {
          if (shown[slot] === digit) return;
          const col = cols.current[slot];
          if (!col) return;
          // The first call places the digit; later ones roll it.
          if (shown[slot] === -1) gsap.set(col, { yPercent: -10 * digit });
          else gsap.to(col, { yPercent: -10 * digit, duration: 0.45, ease: "power3.out", overwrite: true });
          shown[slot] = digit;
        };
        let current = 0;
        const update = (p: number) => {
          const t = Math.min(1, Math.max(0, (p - RUN[0]) / (RUN[1] - RUN[0])));
          const min = FIRST + t * SPAN;
          drawRing(ring.current, t);
          // The readout moves in five-minute steps, so the digits roll rather than flicker.
          const shownMin = Math.round(min / 5) * 5;
          const m = shownMin % 60;
          roll(0, Math.floor(shownMin / 60) % 12 || 12);
          roll(1, Math.floor(m / 10));
          roll(2, m % 10);
          let stop = 0;
          STOPS.forEach((s, i) => {
            if (min >= s - 0.5) stop = i;
          });
          if (stop !== current) {
            current = stop;
            setActive(stop);
          }
        };

        const state = { p: 0 };
        update(0);
        gsap.to(state, {
          p: 1,
          ease: "none",
          onUpdate: () => update(state.p),
          // pinSpacing is explicit: ScrollTrigger turns it off by default inside a flex parent.
          scrollTrigger: { trigger: root.current, start: "top top", end: LENGTH, pin: true, pinSpacing: true, scrub: 0.5 },
        });
        return () => {
          drawRing(ring.current, 0);
          setActive(0);
        };
      });
    },
    { scope: root },
  );

  // Each stop's time, title and copy rise through their masks as it becomes the current one.
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const layer = texts.current[active];
    if (!layer || !motionOK()) return;
    gsap.fromTo(
      layer.querySelectorAll("[data-mask-in]"),
      { yPercent: 105 },
      { yPercent: 0, duration: 0.7, ease: RISE, stagger: 0.06, overwrite: true },
    );
  }, [active]);

  return (
    <section id="afternoon" ref={root} className="scroll-mt-[3vh] px-edge anim:md:py-edge">
      {/* The clock: from 768px with motion. */}
      <div
        data-dark
        className="hidden h-[calc(100svh_-_2_*_max(12px,1.5vw))] min-h-[560px] grid-cols-2 gap-[4vw] rounded-block bg-navy px-[4.5vw] py-[7vh] text-white anim:md:grid"
      >
        {/* Read in order by assistive tech; the scrubbed scene below is decoration. */}
        <ol className="sr-only">
          {parts.map((part, i) => (
            <li key={part.title}>
              {label(STOPS[i] ?? FIRST)}. {part.title}. {part.body}
            </li>
          ))}
        </ol>

        <div aria-hidden="true" className="flex min-h-0 flex-col items-start justify-between gap-6">
          <h2 className="text-[clamp(28px,2.6vw,46px)]">{afternoon.title}</h2>
          <div className="relative aspect-square w-[min(30vw,52svh)] self-center">
            <Ring ref={ring} progress={0} size="lg" track className="absolute inset-0 size-full" />
            <div className="absolute inset-0 grid place-content-center justify-items-center">
              <span className="flex font-display text-[clamp(64px,7.4vw,136px)] font-medium leading-none tracking-[-.04em] [font-variant-numeric:tabular-nums]">
                <Digit col={(el) => void (cols.current[0] = el)} />
                <span>:</span>
                <Digit col={(el) => void (cols.current[1] = el)} />
                <Digit col={(el) => void (cols.current[2] = el)} />
              </span>
              <span className="lab mt-3 text-white/75">PM</span>
            </div>
          </div>
          <ol className="flex gap-3 self-center">
            {parts.map((part, i) => (
              <li key={part.title} className="relative size-[10px]">
                <span className="absolute inset-0 rounded-full bg-white/25" />
                <span
                  className={`absolute inset-0 rounded-full bg-gold transition-[opacity,transform] duration-500 ease-settle ${
                    i === active ? "scale-100 opacity-100" : "scale-50 opacity-0"
                  }`}
                />
              </li>
            ))}
          </ol>
        </div>

        <div aria-hidden="true" className="flex min-h-0 flex-col justify-center">
          <div data-cursor="view" className="relative aspect-[4/3] max-h-[52svh] w-full overflow-hidden rounded-photo bg-navy-soft">
            {parts.map((part, i) => (
              <CircleReveal
                key={part.title}
                active={i === active}
                origin={i % 2 ? "100% 100%" : "0% 100%"}
                className="absolute inset-0"
              >
                <Photo photo={part.photo} className="absolute inset-0" />
              </CircleReveal>
            ))}
          </div>
          <div className="mt-[4vh] grid">
            {parts.map((part, i) => (
              <div
                key={part.title}
                ref={(el) => void (texts.current[i] = el)}
                className={`[grid-area:1/1] ${i === active ? "" : "invisible"}`}
              >
                <span className="block overflow-hidden">
                  <span data-mask-in className="lab block text-gold">
                    {label(STOPS[i] ?? FIRST)}
                  </span>
                </span>
                <span className="mt-3 block overflow-hidden pb-[.1em]">
                  <span data-mask-in className="block font-display text-[clamp(30px,2.8vw,50px)] font-medium leading-[.95] tracking-[-.035em]">
                    {part.title}
                  </span>
                </span>
                <span className="mt-3 block overflow-hidden">
                  <span data-mask-in className="block max-w-[44ch] text-[clamp(16px,1.15vw,19px)] text-white/80">
                    {part.body}
                  </span>
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Stacked cards: below 768px, and at every width without motion. */}
      <div data-reveal data-block data-dark className="rounded-block bg-navy px-5 py-[10vh] text-white tablet:px-[4.5vw] anim:md:hidden">
        <h2 data-lines className="mb-[6vh] text-[clamp(34px,4.4vw,80px)]">
          <Lines lines={[afternoon.title]} mask />
        </h2>
        <ol className="grid gap-4 md:grid-cols-2 md:gap-edge">
          {parts.map((part, i) => {
            const at = STOPS[i] ?? FIRST;
            return (
              <li key={part.title} className="rounded-block bg-navy-soft p-3 pb-6">
                <CircleReveal origin="50% 100%" className="relative aspect-[4/3] overflow-hidden rounded-photo">
                  <Photo photo={part.photo} className="absolute inset-0" />
                </CircleReveal>
                <div className="flex items-center gap-3 px-3 pt-6">
                  <Ring progress={fraction(at)} sweepFrom={0} track className="size-7 shrink-0" />
                  <span className="lab text-gold">{label(at)}</span>
                </div>
                <h3 className="mb-3 mt-4 px-3 text-[clamp(26px,2.4vw,42px)]">{part.title}</h3>
                <p className="max-w-[42ch] px-3 text-[clamp(16px,1.15vw,19px)] text-white/80">{part.body}</p>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
