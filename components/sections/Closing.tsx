"use client";

import { useEffect, useRef, useState } from "react";
import { ButtonLink } from "@/components/ButtonLink";
import { HeroUnderline } from "@/components/gold/HeroUnderline";
import { Kicker } from "@/components/Kicker";
import { shows, Text } from "@/components/Pending";
import { visit } from "@/content/site";
import { dayHours, localNow, shortClock, SHORT_DAYS, visitStatus, WEEK_ORDER, type OpenStatus } from "@/lib/hours";
import { BRUSH, gsap, MOTION, ScrollTrigger, useGSAP } from "@/lib/motion";

const toMinutes = (t: string) => {
  const [h = 0, m = 0] = t.split(":").map(Number);
  return h * 60 + m;
};
const FROM = toMinutes(visit.scale.from);
const SPAN = toMinutes(visit.scale.to) - FROM;
const pct = (min: number) => `${Math.min(100, Math.max(0, ((min - FROM) / SPAN) * 100))}%`;

/** The live pill and the week chart's today row and marker: client only, refreshed every minute. */
function useNowState() {
  const [now, setNow] = useState<{ status: OpenStatus; day: number; minutes: number } | null>(null);
  useEffect(() => {
    const tick = () => setNow({ status: visitStatus(), ...localNow() });
    tick();
    const id = window.setInterval(tick, 60_000);
    return () => window.clearInterval(id);
  }, []);
  return now;
}

/**
 * The closing block: "Come see an afternoon." on one navy card, with the week's hours as a chart
 * (each bar grows in on scroll; today is marked, with a white line at the current time) and four
 * tiles below. Hours come from business.hours, like the nav's chip and the footer.
 */
export function Closing() {
  const root = useRef<HTMLElement>(null);
  const now = useNowState();

  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION, () => {
        const el = root.current;
        if (!el) return;
        const bars = el.querySelectorAll("[data-bar]");
        const path = el.querySelector("h2 [data-underline-path]");
        gsap.set(bars, { scaleX: 0 });
        if (path) gsap.set(path, { strokeDashoffset: 1 });
        const st = ScrollTrigger.create({
          trigger: el,
          start: "top 75%",
          once: true,
          onEnter: () => {
            gsap.to(bars, { scaleX: 1, duration: 1.1, ease: "power3.out", stagger: 0.07, delay: 0.25 });
            if (path) gsap.to(path, { strokeDashoffset: 0, duration: 0.9, ease: BRUSH, autoRound: false, delay: 0.5 });
          },
        });
        return () => st.kill();
      });
    },
    { scope: root },
  );

  const tiles = visit.tiles.filter((t) => shows(t.body));
  const lastLine = visit.title[visit.title.length - 1] ?? "";
  const lead = lastLine.slice(0, lastLine.length - visit.highlight.length);

  return (
    <section ref={root} id={visit.id} aria-labelledby="visit-title" className="scroll-mt-[3vh] px-edge">
      <div
        data-dark
        className="relative overflow-hidden rounded-[26px] bg-navy bg-[radial-gradient(80%_90%_at_85%_0%,var(--navy-soft)_0%,transparent_60%)] px-[max(20px,5.5vw)] py-[max(34px,5.5vw)] text-white nav:rounded-[36px]"
      >
        <div className="grid items-end gap-[clamp(30px,5vw,80px)] nav:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]">
          <div>
            <div data-reveal>
              <Kicker parts={visit.kicker} className="text-white/70" />
            </div>
            <h2 id="visit-title" data-reveal className="relative mt-[18px] text-[clamp(40px,6.2vw,96px)]">
              {visit.title.slice(0, -1).map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
              <span className="block">
                {lead}
                <span data-underline-word className="inline-block">
                  {visit.highlight}
                </span>
              </span>
              <HeroUnderline stroke={2} />
            </h2>
            <p data-reveal className="mb-[26px] mt-[22px] max-w-[26em] text-[clamp(17px,1.5vw,21px)] leading-[1.5] text-white/85">
              {visit.body}
            </p>
            <div data-reveal className="mb-[22px] flex flex-wrap gap-3">
              <ButtonLink link={visit.tour} />
              <ButtonLink link={visit.register} tone="ghost" />
            </div>
            <p
              data-reveal
              aria-live="polite"
              className={`inline-flex min-h-[40px] items-center gap-[10px] rounded-full border border-white/15 bg-white/[.08] py-[9px] pl-3 pr-4 text-[14px] ${now ? "" : "invisible"}`}
            >
              <span className={`relative block size-[9px] rounded-full ${now?.status.open ? "bg-green" : "bg-white/50"}`}>
                {now?.status.open && <span className="absolute -inset-[5px] animate-ping rounded-full border-2 border-green opacity-50 motion-reduce:hidden" />}
              </span>
              <span>{now?.status.text}</span>
            </p>
          </div>

          <div data-reveal>
            <ul aria-label="Opening hours" className="grid gap-[9px]">
              {WEEK_ORDER.map((d) => {
                const h = dayHours(d);
                const today = now?.day === d;
                const marker = today && h && now && now.minutes >= FROM && now.minutes <= FROM + SPAN;
                return (
                  <li
                    key={d}
                    className={`grid grid-cols-[36px_1fr_96px] items-center gap-[14px] text-[12px] nav:grid-cols-[44px_1fr_108px] nav:text-[13px] ${
                      today ? "font-semibold text-white" : "text-white/70"
                    }`}
                  >
                    <span>{SHORT_DAYS[d]}</span>
                    <span
                      aria-hidden="true"
                      className={`relative h-[10px] rounded-full bg-white/[.08] ${today ? "shadow-[0_0_0_1px_color-mix(in_srgb,var(--gold)_50%,transparent)]" : ""}`}
                    >
                      {h && (
                        <span
                          data-bar
                          className="absolute inset-y-0 origin-left rounded-full bg-[linear-gradient(90deg,var(--gold-hi),var(--gold-lo))]"
                          style={{ left: pct(h.opens), width: `calc(${pct(h.closes)} - ${pct(h.opens)})` }}
                        />
                      )}
                      {marker && <i className="absolute -inset-y-[3px] w-[2px] rounded-[2px] bg-white" style={{ left: pct(now.minutes) }} />}
                    </span>
                    <span>{h ? `${shortClock(h.opens)} to ${shortClock(h.closes)}` : visit.closed}</span>
                  </li>
                );
              })}
            </ul>
            <div aria-hidden="true" className="mt-1 grid grid-cols-[36px_1fr_96px] gap-[14px] text-[11px] tracking-[.14em] text-white/55 nav:grid-cols-[44px_1fr_108px]">
              <span />
              <div className="flex justify-between">
                {visit.scale.ticks.map((t) => (
                  <span key={t}>{t}</span>
                ))}
              </div>
              <span />
            </div>
          </div>
        </div>

        {tiles.length > 0 && (
          <ul data-reveal-group className={`mt-[clamp(34px,6vh,64px)] grid gap-3 nav:grid-cols-4`}>
            {tiles.map((t) => (
              <li
                key={t.title}
                data-reveal
                className="rounded-[18px] border border-white/10 bg-white/[.06] px-[22px] py-5 transition-[background-color,transform] duration-300 ease-settle hover:-translate-y-1 hover:bg-white/10"
              >
                <h3 className="mb-[10px] font-body text-[11px] font-semibold uppercase tracking-[.24em] text-white/70">{t.title}</h3>
                <p className="text-[16px] leading-[1.4]">
                  <Text value={t.body} />
                </p>
                <a href={t.link.href} className="mt-2 inline-block text-[14px] text-gold no-underline">
                  {t.link.label} <span aria-hidden="true">→</span>
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
