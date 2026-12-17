"use client";

import { useId, useRef, useState } from "react";
import { GoldGradient } from "@/components/gold/GoldGradient";
import { cursor } from "@/content/site";
import { FINE, gsap, MOTION, useGSAP } from "@/lib/motion";

/** How far a button leans toward the pointer, px. */
const LEAN = 6;
/** The ring grows to this over clips and photos. */
const GROW = 2.6;
const TEXT_INPUT = "input, textarea, select, [contenteditable='true']";

type Mode = keyof typeof cursor | null;

/**
 * Pointer effects, mouse and trackpad only, never with reduced motion. A small gold ring follows
 * the pointer with a slight lag; over anything marked data-cursor="play" or "view" it grows and
 * says so. It hides over text inputs and when the pointer leaves the window. The native cursor
 * stays. Buttons marked data-magnetic lean up to 6px toward the pointer.
 */
export function Cursor() {
  const ring = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<Mode>(null);
  const gradient = `cursor-${useId().replace(/:/g, "")}`;

  useGSAP(() => {
    gsap.matchMedia().add(`${FINE} and ${MOTION}`, () => {
      const el = ring.current;
      if (!el) return;
      const x = gsap.quickTo(el, "x", { duration: 0.32, ease: "power3" });
      const y = gsap.quickTo(el, "y", { duration: 0.32, ease: "power3" });
      let shown = false;
      let magnet: HTMLElement | null = null;
      let mx: gsap.QuickToFunc | null = null;
      let my: gsap.QuickToFunc | null = null;

      const show = (on: boolean) => {
        if (on === shown) return;
        shown = on;
        gsap.to(el, { opacity: on ? 1 : 0, duration: 0.2, overwrite: "auto" });
      };
      const release = () => {
        mx?.(0);
        my?.(0);
        magnet = null;
      };

      let px = -1;
      let py = -1;
      /** What the ring says depends on what is under it. */
      const read = (target: Element | null) => {
        const hit = target?.closest<HTMLElement>("[data-cursor]");
        const next = (hit?.dataset.cursor as Mode) ?? null;
        setMode(next && next in cursor ? next : null);
      };

      const move = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        const target = e.target instanceof Element ? e.target : null;
        px = e.clientX;
        py = e.clientY;
        if (!shown) {
          x(px, px);
          y(py, py);
        }
        x(px);
        y(py);
        show(!target?.closest(TEXT_INPUT));
        read(target);

        const button = target?.closest<HTMLElement>("[data-magnetic]") ?? null;
        if (button !== magnet) {
          release();
          magnet = button;
          if (button) {
            mx = gsap.quickTo(button, "x", { duration: 0.4, ease: "power3" });
            my = gsap.quickTo(button, "y", { duration: 0.4, ease: "power3" });
          }
        }
        if (button && mx && my) {
          const r = button.getBoundingClientRect();
          const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
          const dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
          mx(gsap.utils.clamp(-1, 1, dx) * LEAN);
          my(gsap.utils.clamp(-1, 1, dy) * LEAN);
        }
      };
      const leave = () => {
        show(false);
        release();
      };
      // The page can scroll under a still pointer: look again at what is under it now.
      const scrolled = () => {
        if (!shown || px < 0) return;
        read(document.elementFromPoint(px, py));
        if (magnet && !magnet.matches(":hover")) release();
      };
      const out = (e: PointerEvent) => {
        if (!e.relatedTarget) leave();
      };

      document.addEventListener("pointermove", move, { passive: true });
      document.addEventListener("pointerout", out);
      document.documentElement.addEventListener("pointerleave", leave);
      window.addEventListener("blur", leave);
      window.addEventListener("scroll", scrolled, { passive: true });
      return () => {
        window.removeEventListener("scroll", scrolled);
        document.removeEventListener("pointermove", move);
        document.removeEventListener("pointerout", out);
        document.documentElement.removeEventListener("pointerleave", leave);
        window.removeEventListener("blur", leave);
        release();
        gsap.set(el, { opacity: 0 });
        setMode(null);
      };
    });
  });

  return (
    <div
      ref={ring}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[70] hidden opacity-0 anim:[@media(hover:hover)_and_(pointer:fine)]:block"
    >
      <div
        className="absolute -left-[14px] -top-[14px] grid size-[28px] place-items-center transition-transform duration-500 ease-settle"
        style={{ transform: mode ? `scale(${GROW})` : "scale(1)" }}
      >
        <svg viewBox="0 0 28 28" className="absolute inset-0 size-full overflow-visible">
          <defs>
            <GoldGradient id={gradient} />
          </defs>
          <circle
            cx="14"
            cy="14"
            r="13"
            fill={mode ? "color-mix(in srgb, var(--navy) 55%, transparent)" : "none"}
            stroke={`url(#${gradient})`}
            strokeWidth={mode ? 0.8 : 1.6}
            className="transition-[fill,stroke-width] duration-500"
          />
        </svg>
        <span
          className={`relative text-[5px] font-bold uppercase tracking-[.12em] text-white transition-opacity duration-300 ${mode ? "opacity-100 delay-150" : "opacity-0"}`}
        >
          {mode ? cursor[mode] : ""}
        </span>
      </div>
    </div>
  );
}
