"use client";

import { useRef } from "react";
import { hideStrokes, HanziWrite, writeStrokes } from "@/components/brand/Hanzi";
import { HeroUnderline } from "@/components/gold/HeroUnderline";
import { Kicker } from "@/components/Kicker";
import { Founder } from "@/components/team/Founder";
import { values } from "@/content/site";
import { teachersSection as t } from "@/content/team";
import { BRUSH, gsap, MOTION, ScrollTrigger, useGSAP } from "@/lib/motion";

/**
 * The three words: 自信, 自律, 自强, each written stroke by stroke in navy, once, as the row
 * enters the viewport (all three together, in stroke order), with the English word as a small
 * spaced label and its sentence.
 */
export function ThreeWords() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION, () => {
        const el = root.current;
        if (!el) return;
        const cols = el.querySelectorAll<HTMLElement>("[data-word-chars]");
        cols.forEach(hideStrokes);
        const st = ScrollTrigger.create({
          trigger: el,
          start: "top 75%",
          once: true,
          onEnter: () => cols.forEach((c, i) => void writeStrokes(c).delay(i * 0.35)),
        });
        return () => st.kill();
      });
    },
    { scope: root },
  );

  return (
    <div ref={root}>
      <h3 className="text-[clamp(26px,2.8vw,42px)]">{t.wordsTitle}</h3>
      <ul className="mt-[clamp(28px,5vh,48px)] grid gap-[clamp(32px,4vw,64px)] nav:grid-cols-3">
        {values.panels.map((v) => (
          <li key={v.word}>
            <div data-word-chars role="img" aria-label={v.chinese} className="flex gap-1 text-navy">
              {[...v.chinese].map((c) => (
                <HanziWrite key={c} char={c} className="size-[clamp(72px,7vw,104px)]" />
              ))}
            </div>
            <p className="mt-4 text-[12px] font-semibold uppercase tracking-[.3em] text-ink/70">{v.english}</p>
            <p className="mt-3 max-w-[22em] text-[17px] leading-[1.5]">{v.line}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * The teachers (landing page): the headline with a gold brush stroke sweeping in under "done it.",
 * the founder, the three words, and one link to the whole team. Paper, with a rounded top edge.
 */
export function Teachers() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION, () => {
        const path = root.current?.querySelector("h2 [data-underline-path]");
        if (!path) return;
        gsap.set(path, { strokeDashoffset: 1 });
        const st = ScrollTrigger.create({
          trigger: root.current?.querySelector("h2"),
          start: "top 80%",
          once: true,
          onEnter: () => void gsap.to(path, { strokeDashoffset: 0, duration: 0.9, ease: BRUSH, autoRound: false, delay: 0.45 }),
        });
        return () => st.kill();
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id={t.id} aria-labelledby="teachers-title" className="relative rounded-t-[36px] bg-paper px-gutter py-[clamp(70px,12vh,140px)]">
      <div data-reveal>
        <Kicker parts={t.kicker} className="text-ink/70" />
      </div>
      <h2 id="teachers-title" data-reveal className="relative mt-[18px] max-w-[14em] text-[clamp(40px,6.2vw,96px)]">
        {t.title}{" "}
        <span data-underline-word className="inline-block">
          {t.highlight}
        </span>
        <HeroUnderline stroke={1} />
      </h2>

      <div className="mt-[clamp(44px,8vh,90px)]">
        <Founder />
      </div>

      <div className="mt-[clamp(70px,12vh,130px)]">
        <ThreeWords />
      </div>

      <a
        href={t.more.href}
        className="group mt-[clamp(48px,8vh,80px)] inline-flex items-center gap-2 text-[19px] font-semibold text-navy no-underline"
      >
        <span className="[background:linear-gradient(var(--gold),var(--gold))_0_100%/0_2px_no-repeat] transition-[background-size] duration-300 ease-settle group-hover:[background-size:100%_2px]">
          {t.more.label}
        </span>
        <span aria-hidden="true" className="transition-transform duration-300 ease-settle group-hover:translate-x-1">
          →
        </span>
      </a>
    </section>
  );
}
