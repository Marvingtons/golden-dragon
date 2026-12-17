"use client";

import { useId, useState } from "react";
import { ButtonLink } from "@/components/ButtonLink";
import { HeroUnderline } from "@/components/gold/HeroUnderline";
import { Kicker } from "@/components/Kicker";
import { shows, Text } from "@/components/Pending";
import { business, questions } from "@/content/site";

/**
 * Questions before a visit: an accordion, one open at a time. The answer opens by animating
 * grid-template-rows from 0fr to 1fr. Questions still waiting for the owner's answer show as amber
 * placeholders in development and are left out in production.
 */
export function Questions() {
  const id = useId().replace(/:/g, "");
  const items = questions.items.filter((q) => shows(q.a));
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id={questions.id} aria-labelledby={`${id}-title`} className="scroll-mt-[120px]">
      <div className="grid gap-[clamp(30px,6vw,100px)] nav:grid-cols-[minmax(0,4fr)_minmax(0,7fr)]">
        <div>
          <Kicker parts={questions.kicker} className="text-ink/70" />
          <h2 id={`${id}-title`} className="relative mt-[18px] text-[clamp(32px,4.2vw,62px)]">
            {questions.title}{" "}
            <span data-underline-word className="inline-block">
              {questions.highlight}
            </span>
            <HeroUnderline stroke={2} />
          </h2>
          <p className="mb-6 mt-5 max-w-[20em] text-[17px] leading-[1.5] text-ink/75">{questions.body}</p>
          <ButtonLink link={{ label: business.phone, href: business.phoneHref }} />
        </div>
        <div>
          {items.map((item, i) => {
            const isOpen = open === i;
            return (
              <div key={item.q} className="border-t border-navy/15 last:border-b">
                <h3 className="font-body">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`${id}-a${i}`}
                    id={`${id}-q${i}`}
                    onClick={() => setOpen(isOpen ? null : i)}
                    className="flex w-full items-center justify-between gap-5 py-6 text-left text-[clamp(18px,1.6vw,23px)] font-semibold tracking-[-.015em]"
                  >
                    {item.q}
                    <span
                      aria-hidden="true"
                      className={`relative size-9 shrink-0 rounded-full border transition-[background-color,border-color,transform] duration-500 ease-settle before:absolute before:left-1/2 before:top-1/2 before:h-[2px] before:w-[13px] before:-translate-x-1/2 before:-translate-y-1/2 before:bg-navy after:absolute after:left-1/2 after:top-1/2 after:h-[2px] after:w-[13px] after:-translate-x-1/2 after:-translate-y-1/2 after:bg-navy after:transition-transform after:duration-[400ms] ${
                        isOpen ? "rotate-180 border-gold bg-gold" : "border-navy/20 after:rotate-90"
                      }`}
                    />
                  </button>
                </h3>
                <div
                  id={`${id}-a${i}`}
                  role="region"
                  aria-labelledby={`${id}-q${i}`}
                  className={`grid transition-[grid-template-rows] duration-500 ease-settle ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
                >
                  <div className="overflow-hidden" inert={!isOpen}>
                    <p className="max-w-[38em] pb-[26px] text-[16.5px] leading-[1.55] text-ink/85 nav:pr-[60px]">
                      <Text value={item.a} />
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
