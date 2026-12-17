"use client";

import { Fragment, useRef } from "react";
import { statement } from "@/content/site";
import { gsap, useScene } from "@/lib/motion";

export function Statement() {
  const root = useRef<HTMLElement>(null);

  useScene(root, {
    // Words go from 26% ink to full ink, one by one, as the statement scrolls up the screen. Not
    // pinned: the afternoon clock is the page's one pinned section after the hero.
    wide: () => {
      gsap.fromTo(
        "[data-word]",
        { color: "color-mix(in srgb, var(--ink) 26%, transparent)" },
        {
          color: "var(--ink)",
          duration: 0.36,
          stagger: 0.1,
          ease: "sine.inOut",
          scrollTrigger: { trigger: root.current, start: "top 70%", end: "bottom 65%", scrub: 0.5 },
        },
      );
    },
  });

  return (
    <section
      ref={root}
      aria-label={statement.ariaLabel}
      className="grid grid-cols-[minmax(0,1fr)] gap-[4vw] px-[6vw] pb-[16vh] pt-[18vh] wide:grid-cols-[minmax(0,1fr)_minmax(0,5fr)] anim:min-h-screen anim:content-center anim:pb-[8vh] anim:pt-[8vh]"
    >
      <p className="font-display text-[clamp(32px,4.7vw,86px)] font-normal leading-[1.03] tracking-[-.045em] wide:col-start-2 wide:whitespace-nowrap">
        {statement.lines.map((line) => (
          <Fragment key={line}>
            <span className="-mb-[.14em] block overflow-hidden pb-[.14em]">
              {line.split(" ").map((word, i) => (
                <Fragment key={i}>
                  {i > 0 && " "}
                  <span data-word>{word}</span>
                </Fragment>
              ))}
            </span>{" "}
          </Fragment>
        ))}
      </p>
    </section>
  );
}
