"use client";

import { useRef, useState } from "react";
import { Logo } from "@/components/brand/Logo";
import { CircleWipe } from "@/components/gold/CircleWipe";
import { drawPill, PillRing } from "@/components/gold/PillRing";
import { visit } from "@/content/site";
import { gsap, MOTION, ScrollTrigger, useGSAP } from "@/lib/motion";

/** The mark is .m0 to .m5: cap, H, W, G, figure, D. The parts land H, W, cap, G, D, figure, each from its side. */
const ORDER: { part: number; from: [number, number] }[] = [
  { part: 1, from: [0, 40] },
  { part: 2, from: [0, 40] },
  { part: 0, from: [0, -46] },
  { part: 3, from: [-36, 0] },
  { part: 5, from: [36, 0] },
  { part: 4, from: [20, -30] },
];

/**
 * The footer: the HWGD mark very large across the page. As it comes into view its parts land one
 * by one with a small overshoot, then a gold ring closes around it. Once. Its navy grows over the
 * page as a circle from the bottom (CircleWipe). Without motion the mark and ring are simply there.
 */
export function Footer() {
  const root = useRef<HTMLElement>(null);
  const ring = useRef<SVGRectElement>(null);
  // Full until motion takes over; the ring's own re-renders keep whatever this says.
  const [closed, setClosed] = useState(1);

  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION, () => {
        const mark = root.current?.querySelector("[data-big-mark]");
        if (!mark) return;
        const part = (i: number) => mark.querySelector(`.m${i}`);
        const state = { p: 0 };
        // The ring's rect mounts after it measures itself, so read the ref on every frame.
        const draw = () => drawPill(ring.current, state.p);
        setClosed(0);
        const tl = gsap.timeline({ paused: true });
        ORDER.forEach(({ part: i, from }, n) => {
          tl.fromTo(
            part(i),
            { opacity: 0, x: from[0], y: from[1], scale: 0.86, transformOrigin: "50% 50%" },
            { opacity: 1, x: 0, y: 0, scale: 1, duration: 0.7, ease: "back.out(2.2)" },
            n * 0.13,
          );
        });
        tl.to(state, { p: 1, duration: 1.3, ease: "power2.inOut", onUpdate: draw, onComplete: () => setClosed(1) }, ">-0.25");
        gsap.set(ORDER.map(({ part: i }) => part(i)), { opacity: 0 });
        const st = ScrollTrigger.create({ trigger: mark, start: "top 82%", once: true, onEnter: () => void tl.play() });
        return () => {
          st.kill();
          tl.kill();
          gsap.set(ORDER.map(({ part: i }) => part(i)), { clearProps: "all" });
          setClosed(1);
        };
      });
    },
    { scope: root },
  );

  return (
    <CircleWipe under="bg-paper" over="bg-navy-deep">
      <footer ref={root} data-dark className="overflow-hidden px-[5vw] pb-8 pt-[16vh] text-white">
        <div className="relative mx-auto w-[min(78vw,1280px)]">
          <PillRing
            ref={ring}
            progress={closed}
            stroke={3}
            track
            className="absolute -left-[7%] -top-[16%] h-[132%] w-[114%] text-white"
          />
          <div data-big-mark>
            <Logo variant="mark" className="h-auto w-full overflow-visible" />
          </div>
        </div>
        <div className="mt-[16vh] flex flex-wrap items-center justify-between gap-x-8 gap-y-3 border-t border-white/10 pt-6 text-[14px] text-white/75">
          <span>{visit.footer.name}</span>
          <span>{visit.footer.note}</span>
        </div>
      </footer>
    </CircleWipe>
  );
}
