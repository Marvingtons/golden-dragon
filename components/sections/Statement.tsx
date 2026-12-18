"use client";

import Image from "next/image";
import { Fragment, useRef } from "react";
import { BrushStroke } from "@/components/gold/BrushStroke";
import { statement } from "@/content/site";
import { BRUSH, gsap, MOTION, useGSAP } from "@/lib/motion";

/** Scroll units between one word lighting and the next; each word takes one unit. */
const STEP = 0.6;
/** Unrevealed words: this much of the text color. */
const DIM = 0.16;

const words = statement.sentence.split(" ");
const markWords = statement.mark.split(" ").length;
/** Index of the first word of the brushed closing phrase. */
const markAt = words.length - markWords;

/** A small rounded photo inside the sentence. Decorative: the sentence reads the same without it. */
function Pill({ src, position }: { src: string; position: string }) {
  return (
    <span
      data-pill
      aria-hidden="true"
      className="relative mx-[.14em] inline-block h-[.86em] w-[1.75em] overflow-hidden rounded-full bg-mist align-[-.08em]"
    >
      <Image src={src} alt="" fill sizes="160px" className="object-cover" style={{ objectPosition: position }} />
    </span>
  );
}

/**
 * "We collect your child from school..." A few short sentences, lit word by word as it scrolls up the
 * screen, from 16% of the ink to full. Small photos open inside it after "school." and "Homework"
 * as the reveal reaches them, a brush stroke is painted under the closing phrase as the reveal
 * ends, and three facts rise under it once it is read. Not pinned: the afternoon clock is the
 * page's next pinned section after the hero. Without motion everything is simply there.
 */
export function Statement() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION, () => {
        const el = root.current;
        const sentence = el?.querySelector("[data-sentence]");
        if (!el || !sentence) return;
        const wordEls = gsap.utils.toArray<HTMLElement>("[data-word]", el);
        const pills = gsap.utils.toArray<HTMLElement>("[data-pill]", el);
        const facts = gsap.utils.toArray<HTMLElement>("[data-fact]", el);
        const stroke = el.querySelector("[data-underline-path]");

        gsap.set(wordEls, { opacity: DIM });
        gsap.set(pills, { width: 0, marginLeft: 0, marginRight: 0 });
        gsap.set(stroke, { strokeDashoffset: 1 });
        gsap.set(facts, { opacity: 0, y: 12 });

        // The word each pill follows, in scroll units: it opens once that word is lit.
        const pillAt = pills.map((pill) => {
          const i = wordEls.indexOf(pill.previousElementSibling as HTMLElement);
          return i * STEP + 0.6;
        });
        const pillOpen = pills.map(() => false);
        let factsIn = false;

        const togglePill = (i: number, open: boolean) => {
          pillOpen[i] = open;
          const pill = pills[i];
          if (!pill) return;
          if (open)
            gsap.to(pill, {
              width: "1.75em",
              marginLeft: ".14em",
              marginRight: ".14em",
              duration: 0.6,
              ease: "back.out(1.6)",
              overwrite: true,
              // Back to the stylesheet's em sizes, so the pill follows the type on resize.
              onComplete: () => void gsap.set(pill, { clearProps: "width,marginLeft,marginRight" }),
            });
          else gsap.to(pill, { width: 0, marginLeft: 0, marginRight: 0, duration: 0.35, ease: "power2.inOut", overwrite: true });
        };
        const toggleFacts = (show: boolean) => {
          factsIn = show;
          gsap.to(facts, show ? { opacity: 1, y: 0, duration: 0.6, ease: "power2.out", stagger: 0.08, overwrite: true } : { opacity: 0, y: 12, duration: 0.3, overwrite: true });
        };

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: sentence, start: "top 80%", end: "bottom 55%", scrub: 0.6 },
          onUpdate: () => {
            const t = tl.time();
            pillAt.forEach((at, i) => {
              if (t >= at !== pillOpen[i]) togglePill(i, t >= at);
            });
            const done = tl.progress() > 0.97;
            if (done !== factsIn) toggleFacts(done);
          },
        });
        wordEls.forEach((w, i) => tl.to(w, { opacity: 1, duration: 1 }, i * STEP));
        // The brush stroke is painted as the closing phrase lights, finishing with the reveal.
        const markStart = markAt * STEP;
        tl.to(stroke, { strokeDashoffset: 0, duration: (words.length - markAt) * STEP + 1.4, ease: BRUSH, autoRound: false }, markStart + 0.4);

        return () => {
          gsap.set([...wordEls, ...pills, ...facts], { clearProps: "opacity,transform,width,marginLeft,marginRight" });
          gsap.set(stroke, { strokeDashoffset: 0 });
        };
      });
    },
    { scope: root },
  );

  // Words, a pill after each listed word, and the closing phrase kept on one line under its stroke.
  const body = words.slice(0, markAt).map((word, i) => {
    const pill = statement.pills.find((p) => p.after === word);
    return (
      <Fragment key={i}>
        <span data-word>{word}</span>
        {pill && (
          <>
            {" "}
            <Pill src={pill.src} position={pill.position} />
          </>
        )}{" "}
      </Fragment>
    );
  });

  return (
    <section
      ref={root}
      aria-label={statement.ariaLabel}
      className="flex min-h-screen flex-col justify-center px-gutter py-[16vh]"
    >
      <p className="lab mb-[3vh] text-ink/55">{statement.kicker}</p>
      <p data-sentence className="max-w-[17em] font-display text-[clamp(30px,5.3vw,86px)] font-medium leading-[1.08] tracking-[-.035em]">
        {body}
        <span className="relative whitespace-nowrap">
          {words.slice(markAt).map((word, i) => (
            <Fragment key={i}>
              {i > 0 && " "}
              <span data-word>{word}</span>
            </Fragment>
          ))}
          <BrushStroke stroke={2} className="absolute left-[-2%] top-[93%] h-auto w-[104%]" />
        </span>
      </p>
      <ul className="mt-[9vh] flex flex-wrap gap-x-7 gap-y-2.5 text-[15px] text-ink/70">
        {statement.facts.map((fact) => (
          <li key={fact.lead} data-fact>
            <b className="font-semibold text-ink">{fact.lead}</b> {fact.rest}
          </li>
        ))}
      </ul>
    </section>
  );
}
