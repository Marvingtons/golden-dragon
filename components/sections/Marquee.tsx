"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { classes } from "@/content/site";
import { FINE, gsap, MOTION, ScrollTrigger, useGSAP } from "@/lib/motion";

/** Slow drift, in px a second, and how much scroll speed adds to it. */
const DRIFT = 36;
const BOOST = 0.55;

const ITEMS = classes.items;
type Word = { text: string; zh: boolean; item: number };

/** One row: the class names alternating English and Chinese, starting with English or Chinese. */
const row = (startZh: boolean): Word[] =>
  ITEMS.map((item, i) => {
    const zh = (i % 2 === 1) !== startZh;
    return { text: zh ? item.zh : item.name, zh, item: i };
  });
const ROWS = [row(false), [...row(true)].reverse()];

/**
 * The outline is a 3px stroke painted under a paper fill, so only its outer half shows: CJK fonts
 * draw strokes from overlapping contours, and a plain outline would show every overlap.
 *
 * Two rows of the class names in large outline type, English and Chinese alternating, drifting
 * in opposite directions. Scrolling speeds them up, and they ease back to a slow drift. Hovering
 * a name pauses both rows, fills the name, and opens that class's photo in a circle by the
 * pointer. Each row is two copies end to end; the second is aria-hidden. Without motion the rows
 * stand still.
 */
export function Marquee() {
  const root = useRef<HTMLElement>(null);
  const tracks = useRef<(HTMLDivElement | null)[]>([]);
  const peek = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState<number | null>(null);
  const [shown, setShown] = useState<number | null>(null);
  const paused = useRef(false);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        const offsets = [0, 0];
        let speed = 1;
        let boost = 0;
        let lastY = window.scrollY;
        const tick = (_t: number, dt: number) => {
          const s = Math.min(dt, 64) / 1000;
          const y = window.scrollY;
          const v = Math.abs(y - lastY) / Math.max(s, 0.001);
          lastY = y;
          // Follow the scroll quickly, fall back to the drift slowly.
          boost += (v * BOOST - boost) * (v * BOOST > boost ? 0.25 : 0.04);
          speed += ((paused.current ? 0 : 1) - speed) * 0.08;
          tracks.current.forEach((track, i) => {
            if (!track) return;
            const half = track.scrollWidth / 2;
            if (!half) return;
            const dir = i === 0 ? -1 : 1;
            offsets[i] = ((((offsets[i] ?? 0) + dir * (DRIFT + boost) * speed * s) % half) - half) % half;
            gsap.set(track, { x: offsets[i] });
          });
        };
        // Only runs while the band is on screen.
        const st = ScrollTrigger.create({
          trigger: root.current,
          start: "top bottom",
          end: "bottom top",
          onToggle: (self) => (self.isActive ? gsap.ticker.add(tick) : gsap.ticker.remove(tick)),
        });
        if (st.isActive) gsap.ticker.add(tick);
        return () => {
          gsap.ticker.remove(tick);
          tracks.current.forEach((t) => t && gsap.set(t, { clearProps: "transform" }));
        };
      });

      // The photo circle follows the pointer.
      mm.add(FINE, () => {
        const el = root.current;
        const frame = peek.current;
        if (!el || !frame) return;
        const x = gsap.quickTo(frame, "x", { duration: 0.45, ease: "power3" });
        const y = gsap.quickTo(frame, "y", { duration: 0.45, ease: "power3" });
        const move = (e: PointerEvent) => {
          const r = el.getBoundingClientRect();
          x(e.clientX - r.left - frame.offsetWidth / 2);
          y(e.clientY - r.top - frame.offsetHeight - 24);
        };
        el.addEventListener("pointermove", move);
        return () => el.removeEventListener("pointermove", move);
      });
    },
    { scope: root },
  );

  const enter = (item: number) => {
    paused.current = true;
    setHovered(item);
    if (ITEMS[item]?.preview) setShown(item);
  };
  const leave = () => {
    paused.current = false;
    setHovered(null);
  };
  const photo = hovered !== null && ITEMS[hovered]?.preview;

  return (
    <section ref={root} aria-label={classes.marqueeLabel} className="relative overflow-hidden py-[4vh]">
      {ROWS.map((words, r) => (
        <div
          key={r}
          ref={(el) => void (tracks.current[r] = el)}
          className={`flex w-max will-change-transform ${r === 1 ? "-translate-x-1/4 anim:translate-x-0" : ""}`}
        >
          {[0, 1].map((copy) => (
            <ul key={copy} aria-hidden={copy === 1 || undefined} className="flex shrink-0">
              {words.map((w) => (
                <li
                  key={`${w.item}-${w.zh}`}
                  lang={w.zh ? "zh-Hans" : undefined}
                  onPointerEnter={(e) => e.pointerType === "mouse" && enter(w.item)}
                  onPointerLeave={leave}
                  className={`whitespace-nowrap px-[.32em] font-display text-[clamp(52px,8.4vw,150px)] font-medium leading-[1.08] tracking-[-.035em] transition-colors duration-300 [-webkit-text-stroke:3px_var(--navy)] [paint-order:stroke_fill] ${
                    hovered === w.item ? "text-navy" : "text-paper"
                  }`}
                >
                  {w.text}
                  <span aria-hidden="true" className="ml-[.64em] inline-block size-[.14em] -translate-y-[.28em] rounded-full bg-gold align-middle [-webkit-text-stroke:0]" />
                </li>
              ))}
            </ul>
          ))}
        </div>
      ))}

      {/* The hovered class's photo, opening in a circle above the pointer. Mouse only. */}
      <div
        ref={peek}
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 z-10 hidden size-[200px] overflow-hidden rounded-full transition-[clip-path] duration-500 ease-iris anim:[@media(hover:hover)]:block"
        style={{ clipPath: photo ? "circle(50% at 50% 50%)" : "circle(0% at 50% 50%)" }}
      >
        {shown !== null &&
          ITEMS.map(
            (item, i) =>
              item.preview && (
                <Image
                  key={item.name}
                  src={item.preview}
                  alt=""
                  fill
                  sizes="200px"
                  className={`object-cover ${i === shown ? "" : "invisible"}`}
                />
              ),
          )}
      </div>
    </section>
  );
}
