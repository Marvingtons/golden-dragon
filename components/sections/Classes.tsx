"use client";

import { NextStep } from "@/components/NextStep";
import Image from "next/image";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { BRUSH_UNDERLINES } from "@/components/brand/brush";
import { GoldGradient } from "@/components/gold/GoldGradient";
import { classes, type ClassItem } from "@/content/site";
import { CLASS_INDEX_ID, groupsFromUrl, onPickClasses } from "@/lib/class-filter";
import { gsap, IRIS, MOTION, motionOK, RISE, ScrollTrigger, useGSAP } from "@/lib/motion";

const ITEMS = classes.items;
const ALL = classes.allLabel;
/** Below this width: one column, the photo opens inside the active row, no auto-advance. */
const NARROW = "(max-width: 859px)";
/** How long each class holds before the index moves on by itself, in seconds. */
const HOLD = 3.2;
/** Marquee drift, in px a second, and how much scroll speed adds to it. */
const DRIFT = 36;
const BOOST = 0.55;

const pad = (n: number) => String(n).padStart(2, "0");
const narrow = () => typeof window !== "undefined" && matchMedia(NARROW).matches;

/** The classes in the given groups, with their places in the full list. No groups: every class. */
const inGroups = (groups: readonly string[]) =>
  ITEMS.map((item, i) => ({ item, i })).filter(({ item }) => !groups.length || groups.includes(item.category));

/** One marquee row: every class, English then Chinese, starting `offset` classes in. */
const row = (offset: number) =>
  ITEMS.map((_, i) => (i + offset) % ITEMS.length).flatMap((i) => [
    { i, zh: false, text: ITEMS[i]!.name },
    { i, zh: true, text: ITEMS[i]!.zh },
  ]);
const ROWS = [row(0), row(6)];

/** A class's media: its clip where there is one (played only while active), otherwise its photo. */
function Media({ item, sizes, clip }: { item: ClassItem; sizes: string; clip: boolean }) {
  if (clip && item.clip)
    return (
      <video
        data-clip
        aria-hidden="true"
        muted
        playsInline
        loop
        preload="none"
        poster={`${item.clip}.jpg`}
        className="absolute inset-0 size-full object-cover"
      >
        <source src={`${item.clip}.mp4`} type="video/mp4" />
      </video>
    );
  if (!item.preview) return null;
  return <Image src={item.preview} alt="" fill sizes={sizes} className="object-cover" />;
}

/**
 * The classes. A marquee of the class names, English and Chinese, drifting in two rows that lean
 * into the scroll, then an index of every class with filter chips and a preview panel. The active
 * class (hovered, focused, or advancing by itself every 3.2 seconds on desktop) rolls to its
 * Chinese name with a brush stroke under it, opens its photo in the panel, and lights up wherever
 * it appears in the marquee. Below 860px a tap makes a row active and opens its photo in the row;
 * a second tap follows the link. Without motion nothing moves and changes are instant.
 */
export function Classes() {
  const root = useRef<HTMLElement>(null);
  const tracks = useRef<(HTMLDivElement | null)[]>([]);
  const panel = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const caption = useRef<HTMLDivElement>(null);
  const countEl = useRef<HTMLSpanElement>(null);
  const gradient = `class-g-${useId().replace(/:/g, "")}`;

  /** The categories shown; empty means all. A chip picks one, a link from the hero scene can pick two. */
  const [filter, setFilter] = useState<readonly string[]>([]);
  /** The same, for the entrance, which plays later than the render it was set up in. */
  const filterNow = useRef<readonly string[]>([]);
  const [active, setActive] = useState(0);
  /** Hidden until the entrance has played (with motion); then the first class is active. */
  const [entered, setEntered] = useState(true);
  const held = useRef(false);
  const wasOpen = useRef<boolean | null>(null);
  const started = useRef(0);

  const visible = useMemo(() => inGroups(filter), [filter]);
  const count = visible.length;

  const show = useCallback((i: number) => {
    setActive(i);
    started.current = performance.now();
  }, []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        const el = root.current;
        if (!el) return;

        // The marquee: a slow drift that speeds up with the scroll and eases back. Each row holds
        // three copies of its names; it wraps after one.
        const offsets = [0, 0];
        let boost = 0;
        let lastY = window.scrollY;
        const drift = (_t: number, dt: number) => {
          const s = Math.min(dt, 64) / 1000;
          const y = window.scrollY;
          const v = Math.abs(y - lastY) / Math.max(s, 0.001);
          lastY = y;
          boost += (v * BOOST - boost) * (v * BOOST > boost ? 0.25 : 0.04);
          tracks.current.forEach((track, r) => {
            if (!track) return;
            const third = track.scrollWidth / 3;
            if (!third) return;
            offsets[r] = ((offsets[r] ?? 0) + (DRIFT + boost) * s) % third;
            gsap.set(track, { x: r === 0 ? -(offsets[r] ?? 0) : (offsets[r] ?? 0) - third });
          });
        };
        const band = ScrollTrigger.create({
          trigger: el.querySelector("[data-band]"),
          start: "top bottom",
          end: "bottom top",
          onToggle: (self) => (self.isActive ? gsap.ticker.add(drift) : gsap.ticker.remove(drift)),
        });
        if (band.isActive) gsap.ticker.add(drift);

        // The entrance: the rows rise in a 45ms stagger, the count runs up, the first class opens.
        const rows = gsap.utils.toArray<HTMLElement>("[data-row]", el);
        gsap.set(rows, { opacity: 0, y: 22 });
        setEntered(false);
        const counter = { n: 0 };
        ScrollTrigger.create({
          trigger: el.querySelector("[data-index]"),
          start: "top 75%",
          once: true,
          onEnter: () => {
            gsap.to(rows, { opacity: 1, y: 0, duration: 0.7, ease: RISE, stagger: 0.045, clearProps: "opacity,transform" });
            gsap.to(counter, {
              n: inGroups(filterNow.current).length,
              duration: 0.9,
              ease: "power3.out",
              onUpdate: () => {
                if (countEl.current) countEl.current.textContent = String(Math.round(counter.n));
              },
            });
            setEntered(true);
            show(inGroups(filterNow.current)[0]?.i ?? 0);
          },
        });

        // Auto-advance, desktop only: the bar across the panel fills over HOLD, then the next class.
        const advance = () => {
          const line = bar.current;
          if (!line || narrow()) return;
          if (held.current) {
            gsap.set(line, { scaleX: 1 });
            return;
          }
          const f = (performance.now() - started.current) / (HOLD * 1000);
          gsap.set(line, { scaleX: Math.min(1, f) });
          if (f >= 1) el.dispatchEvent(new Event("class:next"));
        };
        // Only while the index is on screen.
        const index = ScrollTrigger.create({
          trigger: el.querySelector("[data-index]"),
          start: "top bottom",
          end: "bottom top",
          onToggle: (self) => (self.isActive ? gsap.ticker.add(advance) : gsap.ticker.remove(advance)),
        });
        if (index.isActive) gsap.ticker.add(advance);

        return () => {
          gsap.ticker.remove(drift);
          gsap.ticker.remove(advance);
          tracks.current.forEach((t) => t && gsap.set(t, { clearProps: "transform" }));
          gsap.set(rows, { clearProps: "opacity,transform" });
          setEntered(true);
        };
      });
    },
    { scope: root },
  );

  // The next visible class, for the auto-advance.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const next = () => {
      if (!entered || held.current) return;
      const k = visible.findIndex((v) => v.i === active);
      const n = visible[(k + 1) % visible.length];
      if (n) show(n.i);
    };
    el.addEventListener("class:next", next);
    return () => el.removeEventListener("class:next", next);
  }, [active, visible, entered, show]);

  // The panel: the new class opens as a circle from the left edge, settling from 1.1 scale, and
  // its clip plays while it is active. The caption swaps with a short fade and rise.
  const opened = useRef(-1);
  const layerTop = useRef(1);
  useEffect(() => {
    const box = panel.current;
    if (!box || !entered) return;
    const layers = box.querySelectorAll<HTMLElement>("[data-layer]");
    const layer = layers[active];
    if (!layer || opened.current === active) return;
    opened.current = active;
    const animate = motionOK();
    layer.style.zIndex = String(++layerTop.current);
    if (animate) {
      gsap.fromTo(layer, { clipPath: "circle(0% at 0% 62%)" }, { clipPath: "circle(150% at 0% 62%)", duration: 0.85, ease: IRIS, overwrite: true });
      gsap.fromTo(layer.firstElementChild, { scale: 1.1 }, { scale: 1, duration: 1.4, ease: RISE, overwrite: true });
      gsap.fromTo(caption.current, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.35, ease: "power2.out", delay: 0.15, overwrite: true });
    } else {
      gsap.set(layer, { clipPath: "circle(150% at 0% 62%)" });
    }
    root.current?.querySelectorAll<HTMLVideoElement>("video[data-clip]").forEach((v) => {
      const mine = v.closest<HTMLElement>("[data-layer], [data-row]")?.dataset.i === String(active);
      if (mine && animate && !document.hidden) void v.play().catch(() => undefined);
      else v.pause();
    });
  }, [active, entered]);

  // Filtering: the count follows, and the active class moves to the first one still shown.
  const pick = (groups: readonly string[]) => {
    setFilter(groups);
    filterNow.current = groups;
    const next = inGroups(groups);
    const n = next.length;
    const node = countEl.current;
    if (node) {
      if (motionOK()) {
        const c = { n: Number(node.textContent) || n };
        gsap.to(c, { n, duration: 0.5, ease: "power2.out", onUpdate: () => void (node.textContent = String(Math.round(c.n))) });
      } else node.textContent = String(n);
    }
    if (!next.some((v) => v.i === active) && next[0]) show(next[0].i);
  };

  // Links that open the index on a group (lib/class-filter.ts): from the address on load, then live.
  const pickRef = useRef(pick);
  pickRef.current = pick;
  useEffect(() => {
    const asked = groupsFromUrl(classes.categories);
    if (asked.length) pickRef.current(asked);
    return onPickClasses((groups) => pickRef.current(groups));
  }, []);

  const release = () => {
    held.current = false;
    started.current = performance.now();
  };
  const hold = (i: number) => {
    held.current = true;
    if (i !== active) show(i);
  };

  return (
    <section id="classes" ref={root} aria-labelledby="classes-title" className="scroll-mt-0">
      <svg aria-hidden="true" className="absolute size-0">
        <defs>
          <GoldGradient id={gradient} mid={0.6} />
        </defs>
      </svg>

      {/* The marquee: decoration only. Clear of the nav pill at the top. */}
      <div data-band aria-hidden="true" className="class-band overflow-hidden pb-[3vh] pt-[max(104px,10vh)]">
        {ROWS.map((words, r) => (
          <div
            key={r}
            ref={(el) => void (tracks.current[r] = el)}
            className="flex w-max font-display text-[clamp(44px,7.4vw,118px)] font-medium leading-[1.12] tracking-[-.03em] will-change-transform [&+&]:mt-[.04em]"
          >
            {[0, 1, 2].map((copy) => (
              <ul key={copy} className="flex shrink-0 whitespace-nowrap">
                {words.map((w) => (
                  <li
                    key={`${w.i}-${w.zh}`}
                    lang={w.zh ? "zh-Hans" : undefined}
                    data-hot={entered && w.i === active ? "" : undefined}
                    className={w.zh ? "zh" : "en"}
                  >
                    {w.text}
                  </li>
                ))}
              </ul>
            ))}
          </div>
        ))}
      </div>

      <div className="px-edge">
        <div data-index id={CLASS_INDEX_ID} tabIndex={-1} className="rounded-block outline-none bg-mist px-[max(16px,calc(var(--gutter)_-_max(12px,1.5vw)))] pb-[10vh] pt-[9vh] text-ink">
          <div className="mb-[5vh] flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
            <div>
              <p className="lab text-ink/60">{classes.kicker}</p>
              <h2 id="classes-title" className="mt-3 text-[clamp(34px,4.6vw,72px)]">
                <span ref={countEl} className="[font-variant-numeric:tabular-nums]">
                  {ITEMS.length}
                </span>{" "}
                {count === 1 ? classes.title.one : classes.title.many}
                <br /> {classes.title.rest}
              </h2>
              <p className="mt-5 max-w-[26em] text-[clamp(17px,1.4vw,20px)] leading-[1.45] text-ink/80">{classes.line}</p>
            </div>
            <div role="group" aria-label="Filter classes" className="flex flex-wrap gap-2">
              {[ALL, ...classes.categories].map((category) => {
                const n = category === ALL ? ITEMS.length : ITEMS.filter((item) => item.category === category).length;
                const on = category === ALL ? !filter.length : filter.includes(category);
                return (
                  <button
                    key={category}
                    type="button"
                    aria-pressed={on}
                    onClick={() => pick(category === ALL ? [] : [category])}
                    className={`min-h-[40px] rounded-full border-[1.5px] px-[15px] text-[14px] font-semibold transition-colors duration-200 ${
                      on ? "border-navy bg-navy text-white" : "border-navy/20 text-ink hover:border-navy/50"
                    }`}
                  >
                    {category}
                    <sup className="ml-1 text-[10px] opacity-60">{n}</sup>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid items-start gap-[clamp(24px,4vw,70px)] min-[860px]:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
            <ul
              data-has={entered ? "" : undefined}
              className="class-list border-t-[1.5px] border-navy/[.14]"
              // Leaving the list hands the index back to the auto-advance.
              onPointerLeave={release}
              onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node | null) && release()}
            >
              {ITEMS.map((item, i) => {
                const on = entered && i === active;
                const shown = !filter.length || filter.includes(item.category);
                return (
                  <li key={item.name} hidden={!shown} data-row data-i={i} className="border-b-[1.5px] border-navy/[.14]">
                    <a
                      href={item.href}
                      data-active={on ? "" : undefined}
                      onPointerEnter={(e) => e.pointerType === "mouse" && !narrow() && hold(i)}
                      onFocus={() => hold(i)}
                      // Below 860px the first tap opens the row; the second follows the link. Whether
                      // it was open is read on press, before focus makes it active.
                      onPointerDown={() => void (wasOpen.current = on)}
                      onClick={(e) => {
                        const was = wasOpen.current ?? true;
                        wasOpen.current = null;
                        if (narrow() && !was) {
                          e.preventDefault();
                          held.current = true;
                          show(i);
                        }
                      }}
                      className="class-row relative grid grid-cols-[2.2em_minmax(0,1fr)_auto] items-center gap-x-3.5 px-1.5 py-[15px] no-underline min-[860px]:grid-cols-[2.6em_minmax(0,1fr)_auto_1.4em]"
                    >
                      <span className="no text-[13px] font-bold text-ink/50 [font-variant-numeric:tabular-nums]">{pad(i + 1)}</span>
                      <span className="flex min-w-0 items-center gap-3.5">
                        <span className="roll relative block h-[1.18em] overflow-hidden font-display text-[clamp(24px,2.9vw,44px)] font-medium leading-[1.18] tracking-[-.025em]">
                          <span className="truncate">{item.name}</span>
                          <span aria-hidden="true" lang="zh-Hans">
                            {item.zh}
                          </span>
                        </span>
                      </span>
                      <span className="tag whitespace-nowrap rounded-full bg-navy/[.07] px-[11px] py-[5px] text-[13px] font-semibold text-ink/70">
                        {item.category}
                      </span>
                      <span aria-hidden="true" className="arrow hidden text-[20px] min-[860px]:block">
                        &rarr;
                      </span>
                      {/* The brush stroke under the name. */}
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 600 48"
                        className="stroke pointer-events-none absolute bottom-[3px] left-[2.9em] h-auto w-[min(46%,320px)] overflow-visible max-[859px]:bottom-auto max-[859px]:left-[2.5em] max-[859px]:top-[2.6em]"
                      >
                        <path fill={`url(#${gradient})`} d={BRUSH_UNDERLINES[0]} />
                      </svg>
                      {/* Below 860px: the photo opens inside the active row. */}
                      <span aria-hidden="true" className="inline-photo relative col-span-full block overflow-hidden rounded-[16px] min-[860px]:hidden">
                        {on && <Media item={item} sizes="92vw" clip={false} />}
                      </span>
                    </a>
                  </li>
                );
              })}
            </ul>

            {/* The preview panel, desktop only: stays in view while the list scrolls. */}
            <div
              ref={panel}
              aria-hidden="true"
              className="sticky top-[12vh] hidden aspect-[4/5] max-h-[74vh] w-full overflow-hidden rounded-[28px] bg-navy-soft text-white min-[860px]:block"
            >
              {ITEMS.map((item, i) => (
                <div
                  key={item.name}
                  data-layer
                  data-i={i}
                  className="absolute inset-0"
                  style={{ clipPath: i === 0 ? undefined : "circle(0% at 0% 62%)" }}
                >
                  <div className="absolute inset-0">
                    <Media item={item} sizes="(min-width: 860px) 40vw, 1px" clip />
                  </div>
                </div>
              ))}
              <div className="absolute inset-0 z-[60] bg-[linear-gradient(to_top,rgba(14,23,48,.9),rgba(14,23,48,0)_52%)]" />
              <div className="absolute inset-x-[26px] top-[22px] z-[61] h-[3px] overflow-hidden rounded-full bg-white/25">
                <span ref={bar} className="block h-full origin-left scale-x-0 bg-gold" />
              </div>
              <div ref={caption} className="absolute inset-x-[26px] bottom-6 z-[61]">
                <p lang="zh-Hans" className="text-[clamp(34px,3.6vw,56px)] font-bold leading-[1.1] text-gold-hi">
                  {ITEMS[active]?.zh}
                </p>
                <p className="mt-1.5 flex items-center justify-between gap-3 text-[17px] font-semibold">
                  <span>{ITEMS[active]?.name}</span>
                  <span className="text-[13px] uppercase tracking-[.14em] text-[#c9d1e4]">{ITEMS[active]?.category}</span>
                </p>
              </div>
            </div>
          </div>
          <NextStep className="mt-[6vh] !px-0" />
        </div>
      </div>
    </section>
  );
}
