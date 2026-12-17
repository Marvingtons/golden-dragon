"use client";

import Image from "next/image";
import { useRef } from "react";
import { HanziFill } from "@/components/brand/Hanzi";
import { founder } from "@/content/team";
import { gsap, MOTION, ScrollTrigger, useGSAP } from "@/lib/motion";

/**
 * The founder: Ms. Huang's portrait (3:4) on the left, wiped in from the top while the image
 * settles from 1.14, then her navy name plate, then a red 武 seal stamping onto the top right
 * corner. On the right the lede and her path in four steps, joined by a gold line that draws left
 * to right. Once, on entering the viewport. Below 901px it stacks, portrait first, and the path is
 * two by two. Without motion it is all simply there.
 */
export function Founder({ headingLevel = 3 }: { headingLevel?: 2 | 3 }) {
  const root = useRef<HTMLDivElement>(null);
  const H = `h${headingLevel}` as "h2" | "h3";

  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION, () => {
        const el = root.current;
        if (!el) return;
        const q = <E extends Element>(s: string) => el.querySelector<E>(s);
        const frame = q("[data-frame]");
        const img = q("[data-frame] img");
        const plate = q("[data-plate]");
        const seal = q("[data-seal]");
        const line = q("[data-path-line]");
        const steps = el.querySelectorAll("[data-step]");
        gsap.set(frame, { clipPath: "inset(0% 0% 100% 0% round 24px)" });
        gsap.set(img, { scale: 1.14 });
        gsap.set(plate, { opacity: 0, y: 16 });
        gsap.set(seal, { opacity: 0, scale: 1.8, rotate: -14 });
        gsap.set(line, { scaleX: 0 });
        gsap.set(steps, { opacity: 0, y: 14 });
        const tl = gsap
          .timeline({ paused: true })
          .to(frame, { clipPath: "inset(0% 0% 0% 0% round 24px)", duration: 1.2, ease: "power4.inOut" }, 0)
          .to(img, { scale: 1, duration: 1.8, ease: "power3.out" }, 0.1)
          .to(plate, { opacity: 1, y: 0, duration: 0.6, ease: "power3.out" }, 0.9)
          .to(seal, { opacity: 1, scale: 1, rotate: 0, duration: 0.45, ease: "back.out(2.6)" }, 1.25)
          .to(line, { scaleX: 1, duration: 1.4, ease: "power2.inOut" }, 0.6)
          .to(steps, { opacity: 1, y: 0, duration: 0.6, ease: "power3.out", stagger: 0.32 }, 0.6);
        const st = ScrollTrigger.create({ trigger: el, start: "top 72%", once: true, onEnter: () => void tl.play() });
        return () => {
          st.kill();
          tl.kill();
          gsap.set([frame, img, plate, seal, line, steps], { clearProps: "all" });
        };
      });
    },
    { scope: root },
  );

  return (
    <div ref={root} className="grid items-center gap-[clamp(32px,5vw,90px)] nav:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <figure className="relative m-0 w-full max-w-[520px]">
        <div data-frame className="relative aspect-[3/4] overflow-hidden rounded-[24px] bg-mist">
          <Image src={founder.photo} alt={founder.alt} fill sizes="(min-width: 901px) 38vw, 90vw" className="object-cover object-[50%_20%]" />
          <figcaption
            data-plate
            className="absolute inset-x-0 bottom-0 bg-[linear-gradient(to_top,color-mix(in_srgb,var(--navy-deep)_92%,transparent),transparent)] px-6 pb-5 pt-16 text-white"
          >
            <span className="block font-display text-[clamp(24px,2.4vw,34px)] font-medium leading-none tracking-[-.03em]">{founder.name}</span>
            <span className="mt-2 block text-[12px] font-semibold uppercase tracking-[.2em] text-white/80">{founder.role}</span>
          </figcaption>
        </div>
        <span
          data-seal
          aria-hidden="true"
          className="absolute -right-[14px] -top-[14px] grid size-[clamp(56px,6vw,76px)] rotate-[-6deg] place-items-center rounded-[12px] bg-[var(--seal)] text-white shadow-[0_6px_18px_rgba(14,23,48,.3)]"
        >
          <HanziFill char={founder.seal} className="size-[72%]" />
        </span>
      </figure>

      <div>
        <p className="max-w-[30em] text-[clamp(19px,1.7vw,25px)] leading-[1.45] tracking-[-.01em]">{founder.lede}</p>
        <div className="relative mt-[clamp(32px,6vh,56px)]">
          {/* The gold line joining the steps: desktop only, where they sit in one row. */}
          <span
            data-path-line
            aria-hidden="true"
            className="absolute left-[7px] right-[7px] top-[7px] hidden h-[2px] origin-left bg-[linear-gradient(90deg,var(--gold-hi),var(--gold-lo))] nav:block"
          />
          <ol className="relative grid grid-cols-2 gap-x-6 gap-y-8 nav:grid-cols-4">
            {founder.path.map((step) => (
              <li key={step.title} data-step>
                <span aria-hidden="true" className="block size-4 rounded-full border-2 border-gold bg-paper" />
                <H className="mt-4 text-[clamp(20px,1.7vw,26px)]">{step.title}</H>
                <p className="mt-2 text-[15px] leading-[1.45] text-ink/75">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
