"use client";

import Image from "next/image";
import { useId, useRef, useState, type CSSProperties } from "react";
import { HanziFill, HanziWrite, hideStrokes, writeStrokes } from "@/components/brand/Hanzi";
import { BRUSH_RING } from "@/components/brand/brush";
import { GoldGradient } from "@/components/gold/GoldGradient";
import { HeroUnderline } from "@/components/gold/HeroUnderline";
import { Kicker } from "@/components/Kicker";
import { founder, founderStage, team, teachersSection as t } from "@/content/team";
import { gsap, MOTION, ScrollTrigger, useGSAP } from "@/lib/motion";

/** Each orbiting portrait's offset from the stage centre, in its own widths: 45% of the stage width. */
const ORBIT = 3.92;
const place = (i: number, n: number) => {
  const a = (i / n) * Math.PI * 2 - Math.PI / 2;
  // Rounded so the server's and the browser's numbers match exactly.
  const r = (v: number) => Math.round(v * 10) / 10;
  return `translate(${r(Math.cos(a) * ORBIT * 100)}%, ${r(Math.sin(a) * ORBIT * 100)}%)`;
};
const easeInOutCubic = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

/**
 * The founder on the landing page. Left, a square stage: a turning gold brush ring, Ms. Huang's
 * arch portrait revealed from the bottom up, a red 武 seal stamped on its lower right edge, and
 * the ten teachers orbiting her once every 140 seconds, faces upright (each portrait counter-turns).
 * The orbit pauses while the pointer or focus is anywhere on the stage; one teacher hovered or
 * focused grows, turns gold and names themselves under the stage. Her name plate sits below,
 * clear of the orbit. Right, the kicker, headline, lede, her path (lighting row by row as it is
 * scrolled through) and three numbers that count up once. A giant faint 武 writes itself behind.
 *
 * The entrance is CSS, switched by data-in, and only hidden while html.anim is set, so without
 * motion everything is simply there: orbit still, ring still, path lit, numbers final.
 */
export function FounderStage() {
  const root = useRef<HTMLDivElement>(null);
  const gradient = `fs-ring-${useId().replace(/:/g, "")}`;
  const [tip, setTip] = useState<number | null>(null);
  const shown = tip === null ? null : team[tip];

  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION, () => {
        const el = root.current;
        if (!el) return;
        const ghost = el.querySelector<HTMLElement>("[data-ghost]");
        const nums = el.querySelectorAll<HTMLElement>("[data-count]");
        const fill = el.querySelector<HTMLElement>("[data-fill]");
        const steps = el.querySelectorAll<HTMLElement>("[data-step]");
        const path = el.querySelector<HTMLElement>("[data-path]");
        if (ghost) hideStrokes(ghost);
        const from = (b: HTMLElement) => Number(b.dataset.from);
        nums.forEach((b) => (b.textContent = `${from(b)}${b.dataset.suffix ?? ""}`));

        // Once: the stage's entrance (CSS), the ghost writing itself, the numbers counting up.
        let writing: gsap.core.Timeline | null = null;
        const counts: gsap.core.Tween[] = [];
        const enter = ScrollTrigger.create({
          trigger: el,
          start: "top 72%",
          once: true,
          onEnter: () => {
            el.setAttribute("data-in", "");
            if (ghost) writing = writeStrokes(ghost, { speed: 1500, gap: 0.08 }).delay(0.5);
            nums.forEach((b) => {
              const state = { v: from(b) };
              const to = Number(b.dataset.count);
              counts.push(
                gsap.to(state, {
                  v: to,
                  duration: 1.4,
                  delay: 0.5,
                  ease: easeInOutCubic,
                  onUpdate: () => void (b.textContent = `${Math.round(state.v)}${b.dataset.suffix ?? ""}`),
                }),
              );
            });
          },
        });

        // The path fills as it is scrolled through, and each step lights as the line reaches it.
        const light = (p: number) => {
          if (fill) fill.style.transform = `scaleY(${p})`;
          steps.forEach((li, i) => li.toggleAttribute("data-on", p >= (i + 0.35) / steps.length));
        };
        const lit = ScrollTrigger.create({
          trigger: path,
          start: "top 78%",
          end: "bottom 78%",
          onUpdate: (self) => light(self.progress),
          onRefresh: (self) => light(self.progress),
        });

        return () => {
          enter.kill();
          lit.kill();
          writing?.kill();
          counts.forEach((c) => c.kill());
          el.removeAttribute("data-in");
          if (fill) fill.style.transform = "";
          steps.forEach((li) => li.removeAttribute("data-on"));
          nums.forEach((b) => (b.textContent = `${b.dataset.count}${b.dataset.suffix ?? ""}`));
          el.querySelectorAll<SVGPathElement>("[data-hz-stroke]").forEach((p) => gsap.set(p, { clearProps: "opacity,strokeDashoffset" }));
        };
      });
    },
    { scope: root },
  );

  return (
    <div ref={root} className="founder-intro">
      {/* The giant faint 武, behind the text, written once. Positioned against the section. */}
      <div data-ghost aria-hidden="true" className="fs-ghost">
        <HanziWrite char={founder.seal} className="block w-full text-navy" />
      </div>

      <div className="fs-grid">
        <div
          className="fs-stage"
          onMouseLeave={() => setTip(null)}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setTip(null);
          }}
        >
          <div className="fs-ring" aria-hidden="true">
            <svg viewBox="0 0 240 240">
              <defs>
                <GoldGradient id={gradient} mid={0.55} diagonal />
              </defs>
              <g fill={`url(#${gradient})`}>
                {BRUSH_RING.map((d, i) => (
                  <path key={i} d={d} />
                ))}
              </g>
            </svg>
          </div>

          <div className="fs-arch">
            <Image src={founder.photo} alt={founder.alt} fill sizes="(min-width: 901px) 26vw, 56vw" className="object-cover" />
          </div>

          <ul className="fs-orbit">
            {team.map((m, i) => (
              <li key={m.slug} className="fs-av" style={{ "--i": i, transform: place(i, team.length) } as CSSProperties}>
                <a
                  href="/team"
                  aria-label={`${m.name}, ${m.role}`}
                  onMouseEnter={() => setTip(i)}
                  onFocus={() => setTip(i)}
                >
                  <span className="fs-face">
                    <Image src={m.photo} alt="" fill sizes="96px" className="object-cover" />
                  </span>
                </a>
              </li>
            ))}
          </ul>

          <p className="fs-tip" aria-hidden="true" data-on={shown ? "" : undefined}>
            <b>{shown?.name}</b>
            <span>{shown?.role}</span>
          </p>

          <span className="fs-stamp" aria-hidden="true">
            <HanziFill char={founder.seal} className="size-[70%] text-white" />
          </span>

          <p className="fs-plate">
            <b>{founder.name}</b>
            <span>{founder.role}</span>
          </p>
        </div>

        <div className="relative">
          <Kicker parts={t.kicker} className="text-ink/70" />
          <h2 id="teachers-title" className="relative mt-[18px] text-[clamp(40px,5.4vw,84px)] leading-[1.02]">
            {t.title}{" "}
            <span data-underline-word className="inline-block">
              {t.highlight}
            </span>
            <HeroUnderline stroke={1} />
          </h2>
          <p className="mt-[clamp(22px,3.4vh,38px)] max-w-[25em] text-[clamp(19px,1.65vw,25px)] font-medium leading-[1.45] tracking-[-.012em]">
            {founderStage.lede}
          </p>

          <div data-path className="fs-path">
            <span data-fill aria-hidden="true" className="fs-fill" />
            <ol>
              {founder.path.map((step) => (
                <li key={step.title} data-step>
                  <b>{step.title}</b>
                  <span>{step.body}</span>
                </li>
              ))}
            </ol>
          </div>

          <dl className="fs-stats">
            {founderStage.stats.map((s) => (
              <div key={s.label}>
                <dt>{s.label}</dt>
                <dd>
                  <b data-count={s.value} data-from={s.from} data-suffix={s.suffix}>
                    {s.value}
                    {s.suffix}
                  </b>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  );
}
