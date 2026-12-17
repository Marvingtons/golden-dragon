"use client";

import { useId, useRef } from "react";
import { WORDS } from "@/components/brand/paths";
import { CircleReveal } from "@/components/gold/CircleReveal";
import { GoldGradient } from "@/components/gold/GoldGradient";
import { Ring } from "@/components/gold/Ring";
import { Photo } from "@/components/Photo";
import { values } from "@/content/site";
import { gsap, IRIS, RISE, useScene } from "@/lib/motion";

/**
 * The motto: one full-width panel per value, in normal scroll. As each panel enters, its Chinese
 * word wipes in left to right, the English word and line rise through their masks, the photo opens
 * through a circle, and the large faint ring behind it sweeps on: to a third, two thirds, then full
 * across the three panels. Without motion everything is simply there, the rings at their final value.
 */
export function Motto() {
  const root = useRef<HTMLElement>(null);
  const gradient = `motto-${useId().replace(/:/g, "")}`;
  const count = values.panels.length;

  useScene(root, {
    motion: () => {
      gsap.utils.toArray<HTMLElement>("[data-value]").forEach((panel) => {
        const word = panel.querySelector("[data-word]");
        const lines = panel.querySelectorAll("[data-mask-in]");
        gsap.set(word, { clipPath: "inset(0% 100% 0% 0%)" });
        gsap.set(lines, { yPercent: 105 });
        gsap
          .timeline({ scrollTrigger: { trigger: panel, start: "top 72%", once: true } })
          .to(word, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.1, ease: IRIS }, 0)
          .to(lines, { yPercent: 0, duration: 0.7, ease: RISE, stagger: 0.08 }, 0.3);
      });
    },
  });

  return (
    <section ref={root} aria-label={values.ariaLabel} className="px-edge">
      <div data-dark className="relative overflow-hidden rounded-block bg-navy text-white">
        {/* One gradient for every word, so the gold reads the same across all three. */}
        <svg aria-hidden="true" className="absolute size-0">
          <defs>
            <GoldGradient id={gradient} />
          </defs>
        </svg>
        {values.panels.map((panel, i) => (
          <div
            key={panel.word}
            data-value
            className={`grid min-h-[80vh] items-center gap-[8vh] px-5 py-[12vh] tablet:px-[4.5vw] md:grid-cols-[minmax(0,1fr)_auto] md:gap-[6vw] ${
              i > 0 ? "border-t border-white/10" : ""
            }`}
          >
            <div className={i % 2 ? "md:order-2" : ""}>
              <div className="flex flex-wrap items-end gap-x-[3vw] gap-y-4">
                <svg
                  data-word
                  role="img"
                  aria-label={panel.chinese}
                  lang="zh-Hans"
                  viewBox="0 0 214 104"
                  fill={`url(#${gradient})`}
                  className="block h-auto w-[clamp(200px,30vw,500px)]"
                >
                  {WORDS[panel.word].map((d, n) => (
                    <path key={n} d={d} />
                  ))}
                </svg>
                <span className="block overflow-hidden pb-[.12em]">
                  <span data-mask-in className="block font-display text-[clamp(36px,4.4vw,80px)] font-medium leading-[.95] tracking-[-.04em]">
                    {panel.english}
                  </span>
                </span>
              </div>
              <span className="mt-[4vh] block overflow-hidden">
                <span data-mask-in className="block max-w-[30ch] text-[clamp(19px,1.6vw,28px)] leading-[1.3] text-white/80">
                  {panel.line}
                </span>
              </span>
            </div>

            <div className="relative mx-auto aspect-square w-[min(60vw,340px)] md:w-[clamp(240px,26vw,440px)]">
              {/* Large and faint: a third further round on each panel. */}
              <Ring
                progress={(i + 1) / count}
                sweepFrom={i / count}
                sweepDuration={1.6}
                size="lg"
                track
                className="absolute -inset-[18%] size-[136%] opacity-30"
              />
              <CircleReveal className="absolute inset-0 overflow-hidden rounded-full">
                <span data-cursor="view" className="absolute inset-0 z-[1]" />
                <Photo photo={panel.photo} className="absolute inset-0" />
              </CircleReveal>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
