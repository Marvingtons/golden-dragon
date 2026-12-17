"use client";

import { useRef } from "react";
import { HeroUnderline } from "@/components/gold/HeroUnderline";
import { LoopVideo } from "@/components/media/LoopVideo";
import { stageBand as s } from "@/content/site";
import { BRUSH, gsap, MOTION, ScrollTrigger, useGSAP } from "@/lib/motion";

/** How far the card sits in from each side before it opens to full bleed, and its corner radius. */
const INSET = 0.06;
const RADIUS = 36;

/**
 * The show film as a full-bleed band. As it scrolls in it opens from a rounded card (inset 6vw a
 * side) to full bleed with square corners by the time it is centred: a scrubbed clip-path on the
 * wrapper, never on the video. Past the centre it stays open. Not pinned. The copy sits top left
 * over the side scrim, clear of the faces in the lower half. The film loads when near, like every
 * non-hero LoopVideo; with reduced motion it is the poster, already full bleed.
 */
export function StageBand() {
  const root = useRef<HTMLElement>(null);
  const frame = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION, () => {
        const el = frame.current;
        const path = root.current?.querySelector("h2 [data-underline-path]");
        if (!el) return;
        const side = () => Math.round(window.innerWidth * INSET);
        gsap.fromTo(
          el,
          { clipPath: () => `inset(0px ${side()}px 0px ${side()}px round ${RADIUS}px)` },
          {
            clipPath: "inset(0px 0px 0px 0px round 0px)",
            ease: "none",
            scrollTrigger: { trigger: root.current, start: "top bottom", end: "center center", scrub: 0.6, invalidateOnRefresh: true },
          },
        );
        let st: ScrollTrigger | null = null;
        if (path) {
          gsap.set(path, { strokeDashoffset: 1 });
          st = ScrollTrigger.create({
            trigger: root.current?.querySelector("h2"),
            start: "top 75%",
            once: true,
            onEnter: () => void gsap.to(path, { strokeDashoffset: 0, duration: 0.9, ease: BRUSH, autoRound: false, delay: 0.3 }),
          });
        }
        return () => {
          st?.kill();
          gsap.set(el, { clearProps: "clipPath" });
          if (path) gsap.set(path, { strokeDashoffset: 0 });
        };
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} data-dark aria-labelledby="stage-band-title" className="relative h-[70vh] min-h-[460px] md:h-[90vh] md:min-h-[560px]">
      <div ref={frame} className="absolute inset-0 overflow-hidden bg-navy">
        <LoopVideo film="show" scrim="band" className="absolute inset-0" />
        <div className="absolute inset-x-gutter top-[max(14%,64px)] text-white">
          <p className="lab text-gold-hi">{s.kicker}</p>
          <h2 id="stage-band-title" className="relative mt-[2.4vh] max-w-[11em] text-[clamp(38px,5.6vw,92px)]">
            {s.title}{" "}
            <span data-underline-word className="inline-block">
              {s.highlight}
            </span>
            <HeroUnderline stroke={2} />
          </h2>
          <a href={s.link.href} className="group mt-[3.5vh] inline-flex items-center gap-2 text-[17px] font-semibold text-white no-underline">
            <span className="[background:linear-gradient(var(--gold),var(--gold))_0_100%/0_2px_no-repeat] transition-[background-size] duration-300 ease-settle group-hover:[background-size:100%_2px] group-focus-visible:[background-size:100%_2px]">
              {s.link.label}
            </span>
            <span aria-hidden="true" className="transition-transform duration-300 ease-settle group-hover:translate-x-1">
              →
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}
