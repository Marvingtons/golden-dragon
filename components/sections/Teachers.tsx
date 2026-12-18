"use client";

import { useRef } from "react";
import { hideStrokes, HanziWrite, writeStrokes } from "@/components/brand/Hanzi";
import { FounderStage } from "@/components/team/FounderStage";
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
 * The teachers (landing page): the founder stage beside the headline (a gold brush stroke sweeps in
 * under "done it."), her lede, path and numbers; then what the motto means, the three words, and one link to the whole
 * team. Paper, with a rounded top edge.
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
    <section
      ref={root}
      id={t.id}
      aria-labelledby="teachers-title"
      className="relative overflow-hidden rounded-t-[36px] bg-paper px-gutter pb-[clamp(70px,12vh,140px)] pt-[clamp(110px,16vh,190px)]"
    >
      <FounderStage />

      {/* What the motto means, with the saying it comes from set small beside it. */}
      <div data-reveal className="relative mt-[clamp(40px,6vh,70px)] grid items-center gap-x-[clamp(32px,6vw,100px)] gap-y-7 nav:grid-cols-[minmax(0,7fr)_minmax(0,4fr)]">
        <p className="max-w-[30em] text-[clamp(19px,1.65vw,25px)] font-medium leading-[1.45] tracking-[-.012em]">{t.wish.body}</p>
        <p className="border-l border-navy/15 pl-6 text-ink/70">
          <span lang="zh-Hans" className="block text-[26px] leading-[1.3] tracking-[.12em]">
            {t.wish.saying}
          </span>
          <span className="mt-1.5 block text-[14px] leading-[1.45]">{t.wish.caption}</span>
        </p>
      </div>

      <div className="relative mt-[clamp(48px,8vh,90px)]">
        <ThreeWords />
      </div>

      <a
        href={t.more.href}
        className="group relative mt-[clamp(48px,8vh,80px)] inline-flex items-center gap-2 text-[19px] font-semibold text-navy no-underline"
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
