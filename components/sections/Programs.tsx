"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { CircleReveal } from "@/components/gold/CircleReveal";
import { drawRing, Ring } from "@/components/gold/Ring";
import { Photo } from "@/components/Photo";
import { programs, type Program } from "@/content/site";
import { DESK, gsap, MOTION, RISE } from "@/lib/motion";

const ITEMS = programs.cards;

/** A media query's live value. False on the server and before hydration. */
function useMedia(query: string) {
  const [matches, setMatches] = useState(false);
  useEffect(() => {
    const mq = matchMedia(query);
    const sync = () => setMatches(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, [query]);
  return matches;
}

/** Whether the tab is in front. */
function usePageVisible() {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const sync = () => setVisible(!document.hidden);
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, []);
  return visible;
}

/** The program's clip (poster first, loaded only when played), or its photo drifting slowly. */
function Media({ item, video, sizes }: { item: Program; video: (el: HTMLVideoElement | null) => void; sizes: string }) {
  if (!item.clip) {
    return <Photo photo={{ ...item.photo, sizes }} className="slow-zoom absolute inset-0" />;
  }
  return (
    <video
      ref={video}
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
}

/** Plays one video from the list (restarting it when it changes) and pauses the rest. */
function playOnly(videos: (HTMLVideoElement | null)[], index: number | null) {
  videos.forEach((v, i) => {
    if (!v) return;
    if (i === index) {
      if (v.paused) void v.play().catch(() => undefined);
    } else if (!v.paused) {
      v.pause();
      v.currentTime = 0;
    }
  });
}

/**
 * The program stage. From 768px: one large 16:10 stage beside the programs as a tab list. The
 * active program's ring fills over six seconds, then the next takes the stage; hovering or
 * focusing the section pauses it, and once the visitor picks a program it stops advancing. Each
 * change opens the new clip through a circle and slides its title and copy up through a mask.
 * Below 768px: a snap carousel of cards whose centred clip plays. Clips play only while the section
 * is on screen and the tab is in front, and never without motion.
 */
export function Programs() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLUListElement>(null);
  const rings = useRef<(SVGCircleElement | null)[]>([]);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const panels = useRef<(HTMLDivElement | null)[]>([]);
  const stageVideos = useRef<(HTMLVideoElement | null)[]>([]);
  const cardVideos = useRef<(HTMLVideoElement | null)[]>([]);
  const timer = useRef<gsap.core.Tween | null>(null);
  const id = useId().replace(/:/g, "");

  const [active, setActive] = useState(0);
  const [picked, setPicked] = useState(false);
  const [held, setHeld] = useState(false);
  const [onScreen, setOnScreen] = useState(false);
  const [centred, setCentred] = useState(0);
  const desk = useMedia(DESK);
  const motion = useMedia(MOTION);
  const pageVisible = usePageVisible();
  const running = onScreen && pageVisible;

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOnScreen(Boolean(e?.isIntersecting)), { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // The six-second timer for the active program, drawn on its ring.
  useEffect(() => {
    timer.current?.kill();
    timer.current = null;
    rings.current.forEach((r, i) => drawRing(r, i === active && (picked || !motion) ? 1 : 0));
    if (!desk || !motion || picked) return;
    const state = { p: 0 };
    timer.current = gsap.to(state, {
      p: 1,
      duration: programs.advance,
      ease: "none",
      paused: true,
      onUpdate: () => drawRing(rings.current[active] ?? null, state.p),
      onComplete: () => setActive((a) => (a + 1) % ITEMS.length),
    });
    return () => {
      timer.current?.kill();
      timer.current = null;
    };
  }, [active, picked, desk, motion]);

  // Paused off screen, in a hidden tab, and while the visitor hovers or focuses the section.
  useEffect(() => {
    const t = timer.current;
    if (!t) return;
    if (running && !held) t.play();
    else t.pause();
  }, [running, held, active, picked, desk, motion]);

  // Only the active (or, on phones, the centred) clip plays.
  useEffect(() => {
    const play = motion && running;
    playOnly(stageVideos.current, play && desk ? active : null);
    playOnly(cardVideos.current, play && !desk ? centred : null);
  }, [active, centred, desk, motion, running]);

  // The incoming title and copy rise through their masks.
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const panel = panels.current[active];
    if (!panel || !motion) return;
    gsap.fromTo(
      panel.querySelectorAll("[data-mask-in]"),
      { yPercent: 105 },
      { yPercent: 0, duration: 0.7, ease: RISE, stagger: 0.06, overwrite: true },
    );
  }, [active, motion]);

  // Phones: the card nearest the middle of the carousel is the one that plays.
  useEffect(() => {
    const list = track.current;
    if (!list || desk) return;
    let raf = 0;
    const measure = () => {
      raf = 0;
      const mid = list.getBoundingClientRect().left + list.clientWidth / 2;
      let best = 0;
      let dist = Infinity;
      [...list.children].forEach((card, i) => {
        const r = card.getBoundingClientRect();
        const d = Math.abs(r.left + r.width / 2 - mid);
        if (d < dist) {
          dist = d;
          best = i;
        }
      });
      setCentred(best);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(measure);
    };
    measure();
    list.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      list.removeEventListener("scroll", onScroll);
    };
  }, [desk]);

  const pick = (i: number, focus = false) => {
    setPicked(true);
    setActive(i);
    if (focus) tabs.current[i]?.focus();
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const last = ITEMS.length - 1;
    const next = { ArrowDown: active + 1, ArrowRight: active + 1, ArrowUp: active - 1, ArrowLeft: active - 1, Home: 0, End: last }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    pick((next + ITEMS.length) % ITEMS.length, true);
  };

  return (
    <section
      ref={root}
      id="programs"
      aria-label={programs.ariaLabel}
      className="scroll-mt-[3vh] px-edge"
      onPointerEnter={(e) => e.pointerType === "mouse" && setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setHeld(false);
      }}
    >
      {/* From 768px: the stage and the tab list. */}
      <div data-reveal className="hidden grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] items-center gap-[4vw] px-[4.5vw] py-[6vh] md:grid">
        <div>
          <div data-cursor="play" className="relative aspect-[16/10] overflow-hidden rounded-frame bg-navy">
            {ITEMS.map((item, i) => (
              <CircleReveal key={item.title} active={i === active} origin="100% 50%" className="absolute inset-0">
                <Media
                  item={item}
                  video={(el) => void (stageVideos.current[i] = el)}
                  sizes="(min-width: 768px) 55vw, 1px"
                />
              </CircleReveal>
            ))}
          </div>
          <div className="mt-[4vh] grid">
            {ITEMS.map((item, i) => (
              <div
                key={item.title}
                ref={(el) => void (panels.current[i] = el)}
                id={`${id}-panel-${i}`}
                role="tabpanel"
                aria-labelledby={`${id}-tab-${i}`}
                className={`flex flex-col items-start [grid-area:1/1] ${i === active ? "" : "invisible"}`}
              >
                <span className="block overflow-hidden pb-[.1em]">
                  <span data-mask-in className="block font-display text-[clamp(28px,2.4vw,42px)] font-medium leading-[.95] tracking-[-.035em]">
                    {item.title}
                  </span>
                </span>
                <span className="mt-3 block overflow-hidden">
                  <span data-mask-in className="block max-w-[52ch] text-[clamp(16px,1.15vw,19px)]">
                    {item.body}
                  </span>
                </span>
                <small className="mt-4 block text-[14px] font-semibold">{item.note}</small>
                <a
                  href={item.link.href}
                  className="inline-flex min-h-[44px] items-center font-semibold underline underline-offset-[6px]"
                >
                  {item.link.label}
                </a>
              </div>
            ))}
          </div>
        </div>

        <div role="tablist" aria-label={programs.ariaLabel} aria-orientation="vertical" onKeyDown={onKey} className="flex flex-col">
          {ITEMS.map((item, i) => {
            const on = i === active;
            return (
              <button
                key={item.title}
                ref={(el) => void (tabs.current[i] = el)}
                type="button"
                role="tab"
                id={`${id}-tab-${i}`}
                aria-selected={on}
                aria-controls={`${id}-panel-${i}`}
                tabIndex={on ? 0 : -1}
                onClick={() => pick(i)}
                className="group flex items-center gap-[1.4vw] rounded-[14px] py-[1.6vh] text-left"
              >
                <Ring
                  ref={(el) => void (rings.current[i] = el)}
                  progress={0}
                  track
                  className={`size-[clamp(20px,1.9vw,30px)] shrink-0 transition-opacity duration-500 ${on ? "opacity-100" : "opacity-40"}`}
                />
                <span
                  className={`font-display text-[clamp(30px,3.4vw,62px)] font-medium leading-[1] tracking-[-.04em] transition-[opacity,transform] duration-500 ease-settle ${
                    on ? "translate-x-0 opacity-100" : "opacity-60 group-hover:translate-x-2 group-hover:opacity-100"
                  }`}
                >
                  {item.title}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Below 768px: a snap carousel. */}
      <ul
        ref={track}
        data-reveal
        aria-label={programs.ariaLabel}
        className="-mx-edge flex snap-x snap-mandatory gap-3 overflow-x-auto px-edge pb-2 [scrollbar-width:none] md:hidden [&::-webkit-scrollbar]:hidden"
      >
        {ITEMS.map((item, i) => (
          <li key={item.title} className="flex w-[84vw] max-w-[420px] shrink-0 snap-center flex-col rounded-block bg-mist p-3 pb-5">
            <div className="relative aspect-[16/10] overflow-hidden rounded-photo bg-navy">
              <Media item={item} video={(el) => void (cardVideos.current[i] = el)} sizes="84vw" />
            </div>
            <div className="flex flex-1 flex-col items-start px-3 pt-5">
              <h3 className="mb-3 text-[28px]">{item.title}</h3>
              <p className="mb-5">{item.body}</p>
              <small className="mt-auto block text-[14px] font-semibold">{item.note}</small>
              <a
                href={item.link.href}
                className="inline-flex min-h-[44px] items-center font-semibold underline underline-offset-[6px]"
              >
                {item.link.label}
              </a>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
