"use client";

import { useId, useRef } from "react";
import { CustomEase } from "gsap/CustomEase";
import { Logo } from "@/components/brand/Logo";
import { NAME_1, NAME_2, WORDS } from "@/components/brand/paths";
import { useLenisRef } from "@/components/SmoothScroll";
import { motto } from "@/content/site";
import { gsap, MOTION, refreshInPageOrder, useGSAP } from "@/lib/motion";
import { announcePreloaderDone, isPreloading, releasePreloader, SEEN_KEY } from "@/lib/preloader";

gsap.registerPlugin(CustomEase);
// The prototype's curves (reference/hwgd-brand-assets/hwgd-preloader-three-arcs.html).
const POP = CustomEase.create("hwgd-pop", "M0,0 C0.2,1.5 0.4,1 1,1");
const SWEEP = CustomEase.create("hwgd-sweep", "M0,0 C0.5,0 0.15,1 1,1");
const EXIT = CustomEase.create("hwgd-exit", "M0,0 C0.7,0 0.2,1 1,1");

/** Seconds from the start. */
const T = { arcs: [0.16, 0.59, 1.02], pulse: 1.4, exit: 1.98, failSafe: 4.5 };

/** A third of the unit circle, clockwise from a0 to a1 degrees (0 is 3 o'clock). */
function arc(a0: number, a1: number) {
  const r = Math.PI / 180;
  const p = (a: number) => `${Math.cos(a * r).toFixed(5)},${Math.sin(a * r).toFixed(5)}`;
  return `M${p(a0)} A1,1 0 0 1 ${p(a1)}`;
}
const ARCS = [arc(-150, -30), arc(-30, 90), arc(90, 210)];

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
 * "Three arcs" preloader, first homepage load of a session only. A gold ring is drawn in three
 * arcs, one per motto word, while the parts of the HWGD mark land; the ring pulses, the name
 * appears, then the ring opens into a window onto the hero and the logo flies to the nav.
 *
 * Server-rendered and hidden in CSS; the boot script (lib/motion-boot.ts) shows it before the
 * first paint. Never shown with reduced motion. The hero's entrance starts as the window opens.
 */
export function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const lenisRef = useLenisRef();
  const mounted = useRef(false);
  const gradient = `ring-${useId().replace(/:/g, "")}`;

  useGSAP(
    () => {
      const overlay = root.current;
      if (!overlay || !isPreloading()) return;
      const pick = <E extends Element>(s: string) => overlay.querySelector<E>(s);
      const iris = pick<HTMLElement>("[data-iris]");
      const ring = pick<SVGSVGElement>("[data-ring]");
      const logo = pick<HTMLElement>("[data-logo]");
      const logoArt = logo?.querySelector("svg");
      const name = pick<HTMLElement>("[data-name]");
      if (!iris || !ring || !logo || !logoArt || !name) return;

      gsap.matchMedia().add(MOTION, (context) => {
        let live = true;
        let opened = false;
        let failSafe = 0;
        mounted.current = true;

        const unlock = () => {
          releasePreloader();
          lenisRef?.current?.start();
        };

        // The hero starts its own entrance under the opening window.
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
          open();
          unlock(); // also reveals the real nav logo
        };

        const part = (i: number) => logo.querySelector(`[data-part="${i}"]`);
        const tl = gsap.timeline({ paused: true });

        // One movement: an arc sweeps a third of the ring, parts of the mark land, a word shows.
        const move = (n: number, parts: (Element | null)[], from: [number, number]) => {
          const t = T.arcs[n]!;
          tl.to(ring.querySelectorAll("path")[n]!, { strokeDashoffset: 0, duration: 0.4, ease: SWEEP }, t);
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

        // The CSS centring becomes GSAP's, so scale and travel compose with it.
        gsap.set(logo, { x: 0, y: 0, xPercent: -29.9, yPercent: -50.3 });
        move(0, [part(1), part(2), part(0)], [0, 14]); // H, W, cap
        move(1, [part(3)], [-14, 0]); // G
        move(2, [part(5), part(4)], [12, 8]); // D, figure

        // The circle closes: one pulse, and the name appears under the mark.
        tl.to(ring, { scale: 1.07, duration: 0.13, ease: "sine.inOut", yoyo: true, repeat: 1 }, T.pulse);
        tl.to(logo, { scale: 1.04, duration: 0.13, ease: "sine.inOut", yoyo: true, repeat: 1 }, T.pulse);
        tl.fromTo("[data-name] [data-n='1']", { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.32, ease: "power2.out" }, T.pulse);
        tl.fromTo("[data-name] [data-n='2']", { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.32, ease: "power2.out" }, T.pulse + 0.09);

        // Exit: the ring's inside clears into a window onto the hero, then ring and window grow
        // past the screen edges.
        const t0 = T.exit;
        const grow = () => Math.ceil(Math.hypot(window.innerWidth, window.innerHeight) / (ring.getBoundingClientRect().width / 2)) + 1;
        tl.to(iris, { backgroundColor: "rgba(20, 32, 59, 0)", duration: 0.3, ease: "power2.out" }, t0);
        tl.to(name, { opacity: 0, duration: 0.22, ease: "power2.in" }, t0);
        tl.to(iris, { scale: grow, duration: 0.9, ease: EXIT }, t0 + 0.12);
        tl.to(ring, { scale: grow, duration: 0.9, ease: EXIT }, t0 + 0.12);
        tl.to(ring, { opacity: 0, duration: 0.3, ease: "none" }, t0 + 0.12 + 0.6);
        tl.call(open, undefined, t0 + 0.06);

        // The mark flies onto the nav's mark (mark only: the nav never shows the text lines),
        // taking on the nav's color as it lands.
        tl.call(
          () => {
            const target = document.querySelector("[data-nav-logo] svg");
            if (!target) return;
            const a = logo.getBoundingClientRect();
            const b = target.getBoundingClientRect();
            const tone = getComputedStyle(target).color;
            // The mark's box inside the full logo (viewBox 0 0 512 168; mark 30 39 246 91).
            const markW = (a.width * 246) / 512;
            const k = b.width / markW;
            const cx = a.left + a.width / 2;
            const cy = a.top + a.height / 2;
            const mx = a.left + (a.width * 153) / 512;
            const my = a.top + (a.height * 84.5) / 168;
            const scale = Number(gsap.getProperty(logo, "scale")) || 1;
            context.add(() => {
              // Scaling turns about the logo's centre, so the mark's centre lands at
              // centre + k * (mark - centre): move by whatever is left over.
              gsap.to(logo, {
                x: `+=${b.left + b.width / 2 - cx - k * (mx - cx)}`,
                y: `+=${b.top + b.height / 2 - cy - k * (my - cy)}`,
                scale: scale * k,
                duration: 0.82,
                ease: EXIT,
              });
              gsap.to(logoArt, { color: tone, duration: 0.4, delay: 0.42, ease: "power1.inOut" });
            });
          },
          undefined,
          t0 + 0.14,
        );
        tl.call(finish, undefined, t0 + 1.04);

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
      <div data-iris className="preloader-iris" />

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

      <svg data-ring className="preloader-ring" viewBox="-1 -1 2 2">
        <defs>
          <linearGradient id={gradient} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" style={{ stopColor: "var(--gold-hi)" }} />
            <stop offset="0.55" style={{ stopColor: "var(--gold)" }} />
            <stop offset="1" style={{ stopColor: "var(--gold-lo)" }} />
          </linearGradient>
        </defs>
        {ARCS.map((d) => (
          <path key={d} d={d} pathLength={1} stroke={`url(#${gradient})`} />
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
