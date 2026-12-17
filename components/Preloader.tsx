"use client";

import { useEffect, useId, useRef } from "react";
import { CustomEase } from "gsap/CustomEase";
import { BRUSH_PASSES, BRUSH_RING } from "@/components/brand/brush";
import { Logo } from "@/components/brand/Logo";
import { NAME_1, NAME_2, WORDS } from "@/components/brand/paths";
import { GoldGradient } from "@/components/gold/GoldGradient";
import { useLenisRef } from "@/components/SmoothScroll";
import { motto } from "@/content/site";
import { gsap, MOTION, refreshInPageOrder, useGSAP } from "@/lib/motion";
import { announcePreloaderDone, isPreloading, releasePreloader, SEEN_KEY, signalPreloaderDone } from "@/lib/preloader";

gsap.registerPlugin(CustomEase);
// The prototype's curves (reference/hwgd-preloader-brush.html).
const POP = CustomEase.create("hwgd-pop", "M0,0 C0.2,1.5 0.4,1 1,1");
const PAINT = CustomEase.create("hwgd-paint", "M0,0 C0.45,0 0.2,1 1,1");
const WIPE_EASE = CustomEase.create("hwgd-wipe", "M0,0 C0.55,0 0.2,1 1,1");

/** Seconds from the start. */
const T = { arcs: [0.16, 0.59, 1.02], pulse: 1.4, exit: 1.98, failSafe: 4.5 };
/** The first brush pass starts this long after the exit: the moment the hero film starts. */
const WIPE = 0.16;
/** The film starts after this long whatever happens, in ms. */
const FILM_FALLBACK = 6000;

/**
 * The mask line that paints each brushed arc on: a clean arc of the ring's radius (100, centred in
 * the 240 box), from 5 degrees before the brush arc starts to 140 degrees after.
 */
const RING_MASKS = [
  "M29.37,77.74 A100,100 0 0 1 218.48,102.64",
  "M201.92,62.64 A100,100 0 0 1 85.80,213.97",
  "M128.72,219.62 A100,100 0 0 1 55.72,43.40",
];

/** Each wipe pass starts this far off screen (in the panel's 1000-wide box): 1 and 3 to the left, 2 to the right. */
const PASS_FROM = [-1750, 1750, -1750];

const tabVisible = () =>
  new Promise<void>((resolve) => {
    const check = () => {
      if (document.visibilityState !== "visible") return;
      document.removeEventListener("visibilitychange", check);
      resolve();
    };
    document.addEventListener("visibilitychange", check);
    check();
  });

/**
 * Preloader, first homepage load of a session only. A brushed gold ring is painted in three arcs,
 * one per motto word, while the parts of the HWGD mark land; the ring pulses and the name appears.
 * Then the lockup lets go in place and three brush passes wipe the navy away, top, middle,
 * bottom. The real nav is under the panel the whole time.
 *
 * Server-rendered and hidden in CSS; the boot script (lib/motion-boot.ts) shows it before the
 * first paint. Never shown with reduced motion. The hero's entrance starts under the wipe.
 */
export function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const lenisRef = useLenisRef();
  const mounted = useRef(false);
  const id = useId().replace(/:/g, "");
  const gradient = `ring-g-${id}`;

  // The hero film's start signal. Skipped preloader (a repeat visit, reduced motion): now. Otherwise
  // the timeline sends it as the wipe begins, with a fallback in case it never gets there.
  useEffect(() => {
    if (!isPreloading()) {
      signalPreloaderDone();
      return;
    }
    const timer = window.setTimeout(signalPreloaderDone, FILM_FALLBACK);
    return () => window.clearTimeout(timer);
  }, []);
  const panelMask = `panel-m-${id}`;

  useGSAP(
    () => {
      const overlay = root.current;
      if (!overlay || !isPreloading()) return;
      const pick = <E extends Element>(s: string) => overlay.querySelector<E>(s);
      const panel = pick<SVGSVGElement>("[data-panel]");
      const ring = pick<SVGSVGElement>("[data-ring]");
      const logo = pick<HTMLElement>("[data-logo]");
      const name = pick<HTMLElement>("[data-name]");
      if (!panel || !ring || !logo || !name) return;

      gsap.matchMedia().add(MOTION, () => {
        let live = true;
        let opened = false;
        let failSafe = 0;
        mounted.current = true;

        const unlock = () => {
          releasePreloader();
          lenisRef?.current?.start();
        };

        // The hero starts its own entrance under the wipe.
        const open = () => {
          if (opened) return;
          opened = true;
          window.scrollTo(0, 0);
          lenisRef?.current?.scrollTo(0, { immediate: true, force: true });
          refreshInPageOrder();
          announcePreloaderDone();
        };

        const finish = () => {
          if (!live) return;
          live = false;
          window.clearTimeout(failSafe);
          try {
            sessionStorage.setItem(SEEN_KEY, "1");
          } catch {
            // Storage is blocked: nothing to remember.
          }
          signalPreloaderDone();
          open();
          unlock();
        };

        const part = (i: number) => logo.querySelector(`.m${i}`);
        const paints = ring.querySelectorAll("[data-paint]");
        const tl = gsap.timeline({ paused: true });

        // One movement: a brushed arc is painted, parts of the mark land, a word shows.
        // (autoRound off: the dash offset runs 1 to 0, and GSAP would round it to whole pixels.)
        const move = (n: number, parts: (Element | null)[], from: [number, number]) => {
          const t = T.arcs[n]!;
          tl.fromTo(paints[n]!, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.43, ease: PAINT, autoRound: false }, t);
          parts.forEach((p, i) => {
            if (!p) return;
            tl.fromTo(
              p,
              { opacity: 0, x: from[0], y: from[1], scale: 1.1 },
              { opacity: 1, x: 0, y: 0, scale: 1, duration: 0.3, ease: POP },
              t + 0.15 + i * 0.045,
            );
          });
          const word = overlay.querySelectorAll("[data-word]")[n];
          if (word)
            tl.fromTo(word, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.132, ease: "power2.out" }, t + 0.06)
              .to(word, { opacity: 0, y: -8, duration: 0.097, ease: "power2.out" }, t + 0.06 + 0.343);
        };

        // The CSS centring becomes GSAP's, so scaling composes with it.
        gsap.set(logo, { x: 0, y: 0, xPercent: -29.9, yPercent: -50.3 });
        gsap.set(name, { x: 0, xPercent: -50 });
        move(0, [part(1), part(2), part(0)], [0, 14]); // H, W, cap
        move(1, [part(3)], [-14, 0]); // G
        move(2, [part(5), part(4)], [12, 8]); // D, figure

        // The circle closes: one pulse, and the name appears under the mark.
        tl.to(ring, { scale: 1.07, duration: 0.13, ease: "sine.inOut", yoyo: true, repeat: 1 }, T.pulse);
        tl.to(logo, { scale: 1.04, duration: 0.13, ease: "sine.inOut", yoyo: true, repeat: 1 }, T.pulse);
        tl.fromTo("[data-name] [data-n='1']", { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.32, ease: "power2.out" }, T.pulse);
        tl.fromTo("[data-name] [data-n='2']", { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.32, ease: "power2.out" }, T.pulse + 0.09);

        // Exit. The lockup lets go in place: the mark and name shrink a touch as they fade, the
        // ring grows and turns.
        const t0 = T.exit;
        tl.to([logo, name], { opacity: 0, scale: 0.965, duration: 0.28, ease: "power2.in" }, t0);
        tl.to(ring, { opacity: 0, scale: 1.06, rotate: 14, duration: 0.34, ease: "power2.in" }, t0);
        // Then three brush passes wipe the navy away, top, middle, bottom. Each slides in bristle
        // end first, so the leading edge of the wipe is ragged like a real brush.
        panel.querySelectorAll("[data-pass]").forEach((pass, i) => {
          tl.fromTo(pass, { x: PASS_FROM[i] }, { x: 0, duration: 0.62, ease: WIPE_EASE }, t0 + WIPE + i * 0.14);
        });
        // A last fade clears any slivers the passes leave.
        tl.to(panel, { opacity: 0, duration: 0.16, ease: "none" }, t0 + 0.9);
        // The hero film starts from its first frame as the first pass sweeps in.
        tl.call(signalPreloaderDone, undefined, t0 + WIPE);
        tl.call(open, undefined, t0 + 0.33);
        tl.call(finish, undefined, t0 + 1.08);

        const run = async () => {
          await tabVisible();
          if (!live) return;
          lenisRef?.current?.stop();
          failSafe = window.setTimeout(finish, T.failSafe * 1000);
          tl.play(0);
        };
        run().catch(finish);

        return () => {
          live = false;
          window.clearTimeout(failSafe);
          mounted.current = false;
          // React's dev mode remounts at once; only a real unmount should unlock the page.
          queueMicrotask(() => {
            if (mounted.current || !isPreloading()) return;
            unlock();
            announcePreloaderDone();
          });
        };
      });
    },
    { scope: root, dependencies: [] },
  );

  return (
    <div ref={root} aria-hidden="true" className="preloader pointer-events-none fixed inset-0 z-[60] overflow-hidden">
      {/* The navy panel: one rect, masked. The mask is white, with the three brush passes in black
          waiting off screen; where a pass covers the screen, the navy is gone. Transforms on the
          shapes inside this one mask repaint; a mask on an element inside a mask does not (Chrome). */}
      <svg data-panel className="preloader-panel" viewBox="0 0 1000 600" preserveAspectRatio="none">
        <defs>
          <mask id={panelMask} maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="600">
            <rect width="1000" height="600" fill="#fff" />
            {BRUSH_PASSES.map((d, i) => (
              <g key={i} data-pass style={{ transform: `translateX(${PASS_FROM[i]}px)` }}>
                <path d={d} fill="#000" />
              </g>
            ))}
          </mask>
        </defs>
        <rect width="1000" height="600" fill="var(--navy)" mask={`url(#${panelMask})`} />
      </svg>

      {motto.map(({ word, label }) => (
        <div key={word} data-word className="preloader-word">
          <svg viewBox="0 0 214 104" fill="currentColor" className="mx-auto block h-[clamp(44px,6.6vw,78px)] w-auto text-gold-hi">
            {WORDS[word].map((d, i) => (
              <path key={i} d={d} />
            ))}
          </svg>
          <span className="-mr-[.5em] mt-3 block font-body text-[clamp(11px,1.1vw,14px)] font-bold tracking-[.5em] text-white">
            {label}
          </span>
        </div>
      ))}

      {/* The brushed ring: three filled arcs, each painted on through its own mask (a clean arc
          stroke whose dash offset runs from 1 to 0). */}
      <svg data-ring className="preloader-ring" viewBox="0 0 240 240">
        <defs>
          <GoldGradient id={gradient} mid={0.55} diagonal />
          {RING_MASKS.map((d, i) => (
            <mask key={d} id={`ring-m${i}-${id}`} maskUnits="userSpaceOnUse" x="-20" y="-20" width="280" height="280">
              <path data-paint d={d} pathLength={1} />
            </mask>
          ))}
        </defs>
        {BRUSH_RING.map((d, i) => (
          <g key={i} fill={`url(#${gradient})`} mask={`url(#ring-m${i}-${id})`}>
            <path d={d} />
          </g>
        ))}
      </svg>

      <div data-logo className="preloader-logo">
        <Logo variant="full" tone="white" className="h-auto w-full overflow-visible" />
      </div>

      <div data-name className="preloader-name">
        <svg viewBox="0 0 240 34" fill="#fff" className="block h-auto w-full">
          <g data-n="1">
            {NAME_1.map((d, i) => (
              <path key={i} d={d} />
            ))}
          </g>
          <g data-n="2">
            {NAME_2.map((d, i) => (
              <path key={i} d={d} />
            ))}
          </g>
        </svg>
      </div>
    </div>
  );
}
