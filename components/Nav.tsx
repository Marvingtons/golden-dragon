"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/brand/Logo";
import { ButtonLink } from "@/components/ButtonLink";
import { drawPill, PillRing } from "@/components/gold/PillRing";
import { GoldGradient } from "@/components/gold/GoldGradient";
import { useLenisRef } from "@/components/SmoothScroll";
import { nav, programs, type Program } from "@/content/site";
import { openStatus, type OpenStatus } from "@/lib/hours";
import { FINE, gsap, IRIS, motionOK, ScrollTrigger, useGSAP } from "@/lib/motion";
import { heroPhase, onHeroPhase } from "@/lib/nav-gate";

/** The bar's height, and the pill inside it: PILL_TOP from the top, PILL_H tall. */
const BAR = 84;
const PILL_TOP = 12;
const PILL_H = 60;
/** Padding inside the pill's ends and around the preview panel's content. */
const INNER = 14;
/** The mark shrinks to this in the pill: 44px tall at the top, 34px in the pill. */
const MARK_SCALE = 34 / 44;
/** Without the hero scene: pixels of scroll before the bar condenses, and back up before it opens. */
const CONDENSE = 80;
const HYSTERESIS = 40;
/** Hover preview open delay, ms. */
const OPEN_DELAY = 120;

/** The program card a nav link previews, if any. */
const previewOf = (i: number | null): number | undefined => {
  const link = i === null ? undefined : nav.links[i];
  return link && "preview" in link ? link.preview : undefined;
};
/** The links that preview a program, in bar order. */
const PREVIEWS = nav.links.flatMap((link, i) => ("preview" in link ? [{ link: i, card: link.preview }] : []));

/** Section anchors on the home page ("/#programs") also work from the inner pages. */
const rooted = (href: string) => (href.startsWith("#") ? `/${href}` : href);

/**
 * The pill's glass: lighter and more translucent than the page under it, blurred, with a faint
 * inner edge. Shared by the pill and the preview panel that grows out of it.
 */
const GLASS =
  "bg-[linear-gradient(180deg,rgba(255,255,255,.9),rgba(255,255,255,.76))] [backdrop-filter:blur(20px)_saturate(1.8)] [-webkit-backdrop-filter:blur(20px)_saturate(1.8)] shadow-[inset_0_1px_0_rgba(255,255,255,.9),inset_0_0_0_1px_rgba(255,255,255,.45)]";
/** The soft shadow that lifts the pill off the page, on its own layer so it can fade. */
const LIFT = "shadow-[0_14px_36px_-14px_rgba(14,23,48,.55),0_3px_10px_-4px_rgba(14,23,48,.22)]";

function Arrow() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="size-[1em] shrink-0 transition-transform duration-300 ease-settle group-hover/arrow:translate-x-1">
      <path d="M2 8h11M9 3.5 13.5 8 9 12.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** A preview's clip: its poster is there from the start, and the video fades in once it plays. */
function PanelClip({ src, play }: { src: string; play: boolean }) {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (play && motionOK()) {
      v.currentTime = 0;
      void v.play().catch(() => undefined);
    } else {
      v.pause();
      setPlaying(false);
    }
  }, [play]);

  return (
    <div className="relative aspect-[16/10] overflow-hidden rounded-[14px] bg-navy">
      {/* eslint-disable-next-line @next/next/no-img-element -- the clip's own poster frame, already small */}
      <img src={`${src}.jpg`} alt="" decoding="async" className="absolute inset-0 size-full object-cover" />
      <video
        ref={video}
        aria-hidden="true"
        muted
        playsInline
        loop
        preload="none"
        onPlaying={() => setPlaying(true)}
        className={`absolute inset-0 size-full object-cover transition-opacity duration-300 ease-settle ${playing ? "opacity-100" : "opacity-0"}`}
      >
        {play && <source src={`${src}.mp4`} type="video/mp4" />}
      </video>
    </div>
  );
}

/** One program in the preview panel: clip, title, a line of copy and the link, and quick facts if there are any. */
function PanelSlide({
  card,
  state,
  open,
  linkRef,
  onLinkKey,
  onLinkClick,
}: {
  card: Program;
  state: "before" | "current" | "after";
  /** Whether the panel is open: only the open panel's current clip plays. */
  open: boolean;
  linkRef?: (el: HTMLAnchorElement | null) => void;
  onLinkKey: (e: KeyboardEvent<HTMLAnchorElement>) => void;
  onLinkClick: () => void;
}) {
  const current = state === "current";
  const facts = card.facts ?? [];
  return (
    <div
      aria-hidden={!current || undefined}
      className={`grid gap-6 transition-[transform,opacity] duration-[380ms] ease-settle [grid-area:1/1] ${
        facts.length ? "grid-cols-[36%_minmax(0,1fr)_minmax(0,150px)]" : "grid-cols-[36%_minmax(0,1fr)]"
      } ${current ? "translate-x-0 opacity-100" : `pointer-events-none opacity-0 ${state === "before" ? "-translate-x-8" : "translate-x-8"}`}`}
    >
      {card.clip ? <PanelClip src={card.clip} play={current && open} /> : <div className="aspect-[16/10] rounded-[14px] bg-navy" />}
      <div className="flex min-w-0 flex-col py-1">
        <span className="font-display text-[44px] font-medium leading-[.95] tracking-[-.035em]">{card.title}</span>
        <p className="mt-3 text-[18px] leading-[1.4] text-navy/80">{card.body}</p>
        <a
          ref={linkRef}
          href={rooted(card.link.href)}
          tabIndex={current ? undefined : -1}
          onKeyDown={onLinkKey}
          onClick={onLinkClick}
          className="group/arrow mt-auto inline-flex items-center gap-2 self-start pt-2 text-[16px] font-semibold no-underline"
        >
          {card.link.label}
          <Arrow />
        </a>
      </div>
      {facts.length > 0 && (
        <dl className="flex flex-col gap-4 border-l border-navy/10 py-1 pl-5">
          {facts.map((f) => (
            <div key={f.label}>
              <dt className="lab text-[11px] text-navy/55">{f.label}</dt>
              <dd className="mt-1 text-[15px] font-medium leading-[1.3]">{f.value}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}

/**
 * The site nav, one element in two states. At the top of the home page it is a full-width
 * transparent bar over the hero (whose own scrim keeps it readable): white mark, links in the
 * middle, the open-now chip and Register on the right. Further down (and always on the inner pages)
 * a glass pill fades and settles in around the same content while the left and right clusters
 * glide in: transforms and opacity only, so nothing reflows. On the home page it changes shape
 * only while the hero photo is still: after the photo reaches its tile on the way down, and once
 * it is back at rest on the way up.
 *
 * On a mouse, hovering or focusing a program link grows a panel out of the pill (its clip, title,
 * one line of copy and quick facts); moving to another program link slides the content across.
 * The gold arc under the links marks the section on screen; the thin gold ring around Register
 * fills with progress through the page. Below 901px: mark, status dot, and a menu button that
 * opens a full-screen menu through a circle.
 */
export function Nav() {
  const pathname = usePathname();
  const home = pathname === "/";
  const lenisRef = useLenisRef();
  const panelId = `panel-${useId().replace(/:/g, "")}`;
  const arcGradient = `navarc-${useId().replace(/:/g, "")}`;

  const root = useRef<HTMLElement>(null);
  const row = useRef<HTMLDivElement>(null);
  const left = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const right = useRef<HTMLDivElement>(null);
  const ring = useRef<SVGRectElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const slides = useRef<HTMLDivElement>(null);
  const panelLinks = useRef<Record<number, HTMLAnchorElement | null>>({});
  const register = useRef<HTMLSpanElement>(null);
  const menuEl = useRef<HTMLDivElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const links = useRef<(HTMLAnchorElement | null)[]>([]);
  const openTimer = useRef(0);

  const [scrolled, setScrolled] = useState(false);
  const [preview, setPreview] = useState<number | null>(null);
  /** The last preview opened, kept so the panel holds its content while it closes. */
  const [shown, setShown] = useState<number | null>(null);
  const [menu, setMenu] = useState(false);
  const [active, setActive] = useState<number | null>(null);
  /** Where the section arc sits, and whether it slides there (it only slides from one link to another). */
  const [arc, setArc] = useState({ x: 0, slide: false });
  const [status, setStatus] = useState<OpenStatus | null>(null);
  const [fine, setFine] = useState(false);
  /** False until the pill has been measured: no transitions before then, so nothing glides in on load. */
  const [ready, setReady] = useState(false);

  const pill = (!home || scrolled || preview !== null) && !menu;
  const panelOpen = preview !== null;
  const shownCard = previewOf(shown);

  // The open-now chip: client only, so the server and the first client render match.
  useEffect(() => {
    const tick = () => setStatus(openStatus());
    tick();
    const id = window.setInterval(tick, 60_000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const mq = matchMedia(FINE);
    const sync = () => setFine(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // Where the pill's ends fall, how far each cluster slides in to meet them, how much wider the
  // bar is than the pill (the pill grows from that), and the panel's height.
  useEffect(() => {
    const el = root.current;
    const r = row.current;
    const l = left.current;
    const ul = list.current;
    const rt = right.current;
    const sl = slides.current;
    if (!el || !r || !l || !ul || !rt) return;
    const measure = () => {
      const width = el.clientWidth;
      const pad = parseFloat(getComputedStyle(r).paddingLeft) || 0;
      const linksWidth = ul.offsetWidth;
      const side = Math.max(l.offsetWidth * MARK_SCALE, rt.offsetWidth) + 28 + INNER;
      const dx = linksWidth > 0 ? Math.max(12, (width - linksWidth - 2 * side) / 2) : 12;
      el.style.setProperty("--dx", `${dx}px`);
      el.style.setProperty("--slide", `${Math.max(0, dx + INNER - pad)}px`);
      el.style.setProperty("--grow", String(width / Math.max(1, width - 2 * dx)));
      if (sl) el.style.setProperty("--panel", `${sl.offsetHeight + INNER * 2}px`);
    };
    measure();
    const frame = requestAnimationFrame(() => setReady(true));
    const ro = new ResizeObserver(measure);
    [el, ul, rt, sl].forEach((n) => n && ro.observe(n));
    void document.fonts.ready.then(measure);
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
    };
  }, [fine]);

  // The gold arc sits under the link for the section on screen. It slides only from one link to
  // another; appearing, it is placed first and then fades in, so it never passes beside a label.
  const lastActive = useRef<number | null>(null);
  useEffect(() => {
    const from = lastActive.current;
    lastActive.current = active;
    if (active === null) return;
    const place = (slide: boolean) => {
      const a = links.current[active];
      if (a) setArc({ x: a.offsetLeft + a.offsetWidth / 2, slide });
    };
    place(from !== null);
    const onResize = () => place(false);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [active]);

  // Scroll: fill the Register ring with page progress, condense the bar, and track which linked
  // section is on screen. Runs with reduced motion too: it follows the reader's scrolling.
  useGSAP(
    () => {
      // On the home page with the hero scene running, the bar condenses going down once the photo
      // has reached its tile, and opens going up once it is back at rest: never while it moves.
      // Otherwise it goes by position, with a little hysteresis so it cannot flicker.
      const byPosition = (self: ScrollTrigger) => {
        if (home && heroPhase() !== null) return;
        const y = self.scroll();
        setScrolled((was) => (self.direction < 0 ? y > CONDENSE - HYSTERESIS && was : y > CONDENSE || (was && y > CONDENSE - HYSTERESIS)));
      };
      const sync = (self: ScrollTrigger) => {
        drawPill(ring.current, self.progress);
        byPosition(self);
      };
      ScrollTrigger.create({ start: 0, end: "max", onUpdate: sync, onRefresh: sync });
      const off = onHeroPhase((p) => {
        if (!home || p === null) return;
        if (p === "tile") setScrolled(true);
        else if (p === "rest") setScrolled(false);
      });
      setActive(null);
      if (home) {
        const seen = new Set<string>();
        nav.links.forEach((link, i) => {
          const id = link.href.split("#")[1];
          if (!id || seen.has(id)) return;
          seen.add(id);
          const section = document.getElementById(id);
          if (!section) return;
          ScrollTrigger.create({
            trigger: section,
            start: "top 60%",
            end: "bottom 40%",
            onToggle: (self) => setActive((a) => (self.isActive ? i : a === i ? null : a)),
          });
        });
      }
      return off;
    },
    { dependencies: [pathname, home], revertOnUpdate: true },
  );

  // Previews close on scroll.
  useEffect(() => {
    if (preview === null) return;
    const y0 = window.scrollY;
    const onScroll = () => {
      if (Math.abs(window.scrollY - y0) > 8) setPreview(null);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [preview]);

  // A closed panel is out of the tab order and the accessibility tree.
  useEffect(() => {
    panel.current?.toggleAttribute("inert", preview === null);
  }, [preview]);

  const schedule = (i: number) => {
    window.clearTimeout(openTimer.current);
    if (!fine || menu || previewOf(i) === undefined) {
      setPreview(null);
      return;
    }
    // Already open: switch at once, so the panel stays open and the content slides across.
    const open = () => {
      setShown(i);
      setPreview(i);
    };
    if (preview !== null) open();
    else openTimer.current = window.setTimeout(open, OPEN_DELAY);
  };
  const closePreview = () => {
    window.clearTimeout(openTimer.current);
    setPreview(null);
  };
  useEffect(() => () => window.clearTimeout(openTimer.current), []);

  /** Focusable things after link i in the bar, for leaving the panel forward. */
  const after = (i: number) => links.current[i + 1] ?? register.current?.querySelector("a") ?? null;

  const onLinkKey = (e: KeyboardEvent<HTMLAnchorElement>, i: number) => {
    const target = panelLinks.current[i];
    if (e.key === "Tab" && !e.shiftKey && preview === i && target) {
      e.preventDefault();
      target.focus();
    }
  };
  const onPanelKey = (e: KeyboardEvent<HTMLAnchorElement>) => {
    if (preview === null) return;
    if (e.key === "Tab") {
      e.preventDefault();
      if (e.shiftKey) links.current[preview]?.focus();
      else after(preview)?.focus();
    }
  };

  // Escape closes the preview or the menu and puts focus back where it came from.
  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (menu) {
        setMenu(false);
        menuButton.current?.focus();
      } else if (preview !== null) {
        const trigger = links.current[preview];
        closePreview();
        if (root.current?.contains(document.activeElement)) trigger?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menu, preview]);

  // The phone menu: opens through a circle from the menu button, links rise in a stagger, and
  // the page stops scrolling. Focus stays inside while it is open.
  const menuOpened = useRef(false);
  useEffect(() => {
    const overlay = menuEl.current;
    const button = menuButton.current;
    if (!overlay || !button) return;
    if (!menu && !menuOpened.current) return;
    menuOpened.current = menu;
    const b = button.getBoundingClientRect();
    const at = `${b.left + b.width / 2}px ${b.top + b.height / 2}px`;
    const radius = Math.hypot(Math.max(b.left, window.innerWidth - b.left), Math.max(b.top, window.innerHeight - b.top)) + 20;
    const items = overlay.querySelectorAll("[data-menu-item]");
    const animate = motionOK();
    gsap.killTweensOf([overlay, items]);

    if (menu) {
      overlay.style.visibility = "visible";
      overlay.removeAttribute("inert");
      lenisRef?.current?.stop();
      document.documentElement.style.overflow = "hidden";
      if (animate) {
        gsap.fromTo(overlay, { clipPath: `circle(0px at ${at})` }, { clipPath: `circle(${radius}px at ${at})`, duration: 0.75, ease: IRIS });
        gsap.fromTo(items, { opacity: 0, y: 36 }, { opacity: 1, y: 0, duration: 0.6, ease: "power3.out", stagger: 0.05, delay: 0.22 });
      } else {
        gsap.set(overlay, { clipPath: "none" });
        gsap.set(items, { opacity: 1, y: 0 });
      }
      overlay.querySelector<HTMLElement>("a")?.focus({ preventScroll: true });
    } else {
      const done = () => {
        overlay.style.visibility = "hidden";
        overlay.setAttribute("inert", "");
      };
      lenisRef?.current?.start();
      document.documentElement.style.overflow = "";
      if (animate) gsap.to(overlay, { clipPath: `circle(0px at ${at})`, duration: 0.5, ease: IRIS, onComplete: done });
      else done();
    }
  }, [menu, lenisRef]);

  // The menu closes if the window grows past the phone layout.
  useEffect(() => {
    const mq = matchMedia("(min-width: 901px)");
    const close = () => mq.matches && setMenu(false);
    mq.addEventListener("change", close);
    return () => mq.removeEventListener("change", close);
  }, []);

  const trapMenu = (e: KeyboardEvent<HTMLElement>) => {
    if (!menu || e.key !== "Tab") return;
    const overlay = menuEl.current;
    const button = menuButton.current;
    if (!overlay || !button) return;
    const stops = [button, ...overlay.querySelectorAll<HTMLElement>("a[href]")];
    const first = stops[0];
    const last = stops[stops.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last?.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first?.focus();
    }
  };

  /** The pill settles in from the full width of the bar: scale and opacity only. */
  const condense: CSSProperties = {
    opacity: pill ? 1 : 0,
    transform: pill ? "none" : "scale(var(--grow), 1.15)",
  };
  const slide = (dir: 1 | -1) => ({ transform: pill ? `translateX(calc(var(--slide) * ${dir}))` : "translateX(0px)" });
  const ends = { left: "var(--dx)", right: "var(--dx)" } as const;
  /** The order of the preview links, for sliding the content in the direction of travel. */
  const order = (i: number | null) => PREVIEWS.findIndex((p) => p.link === i);

  return (
    <nav
      ref={root}
      aria-label={nav.label}
      data-dark={!pill || undefined}
      onPointerLeave={closePreview}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) closePreview();
      }}
      onKeyDown={trapMenu}
      className={`pointer-events-none fixed inset-x-0 top-0 z-50 transition-colors duration-[450ms] ease-settle ${
        pill ? "text-navy" : "text-white"
      } ${ready ? "" : "[&_*]:!transition-none"}`}
      style={{ height: BAR }}
    >
      {/* The pill's shadow, the pill, then the panel that grows out of it. Each is its own layer and
          only its transform and opacity change. */}
      <div
        aria-hidden="true"
        className={`absolute rounded-[30px] transition-[transform,opacity] duration-[450ms] ease-settle ${LIFT}`}
        style={{ ...ends, top: PILL_TOP, height: PILL_H, ...condense, opacity: pill && !panelOpen ? 1 : 0 }}
      />
      <div
        aria-hidden="true"
        className={`absolute rounded-[30px] transition-[transform,opacity] duration-[450ms] ease-settle ${LIFT}`}
        style={{ ...ends, top: PILL_TOP, height: `calc(${PILL_H}px + var(--panel, 0px))`, opacity: panelOpen ? 1 : 0 }}
      />
      <div
        aria-hidden="true"
        className={`absolute transition-[transform,opacity,border-radius] duration-[450ms] ease-settle ${GLASS} ${
          panelOpen ? "rounded-t-[30px]" : "rounded-[30px]"
        } ${pill ? "pointer-events-auto" : ""}`}
        style={{ ...ends, top: PILL_TOP, height: PILL_H, ...condense }}
      />
      <div
        aria-hidden="true"
        className={`absolute hidden origin-top rounded-b-[26px] transition-transform duration-[320ms] ease-settle nav:block ${GLASS} ${
          panelOpen ? "pointer-events-auto scale-y-100" : "scale-y-0 delay-[60ms]"
        }`}
        style={{ ...ends, top: PILL_TOP + PILL_H, height: "var(--panel, 0px)" }}
      >
        <span className="absolute inset-x-[14px] top-0 h-px bg-navy/10" />
      </div>

      {/* The phone menu, under the bar so the mark and the close button stay on top. */}
      <div
        ref={menuEl}
        id="site-menu"
        role="dialog"
        aria-modal="true"
        aria-label={nav.menu.open}
        data-dark
        className="pointer-events-auto invisible fixed inset-0 flex flex-col overflow-y-auto bg-navy px-6 pb-8 pt-[112px] text-white nav:hidden"
      >
        <ul className="flex flex-col gap-[3.2vh]">
          {nav.links.map((link) => (
            <li key={link.label} data-menu-item>
              <a href={link.href} onClick={() => setMenu(false)} className="block no-underline">
                <span className="block font-display text-[clamp(38px,11vw,56px)] font-medium leading-[.95] tracking-[-.035em]">
                  {link.label}
                </span>
                <span lang="zh-Hans" className="mt-1 block text-[17px] text-white/60">
                  {link.zh}
                </span>
              </a>
            </li>
          ))}
        </ul>
        <div data-menu-item className="mt-auto flex flex-wrap gap-3 pt-10">
          <ButtonLink link={nav.cta} />
          <ButtonLink link={nav.tour} tone="ghost" />
        </div>
      </div>

      {/* Side padding matches the page gutters (5vw) from 901px. */}
      <div ref={row} className="relative flex h-full items-center justify-between px-5 nav:px-[5vw]">
        <div ref={left} className="pointer-events-auto transition-transform duration-[450ms] ease-settle" style={slide(1)}>
          <Link
            href={nav.brand.href}
            data-nav-logo
            aria-label={nav.brand.label}
            onClick={() => setMenu(false)}
            className="block origin-left transition-[transform,color] duration-[450ms] ease-settle"
            style={{ transform: pill ? `scale(${MARK_SCALE})` : "scale(1)" }}
          >
            {/* Mark only: the full logo's text lines are unreadable at nav size. */}
            <Logo variant="mark" tone={pill ? "navy" : "white"} decorative className="h-[44px] w-auto !text-current" />
          </Link>
        </div>

        <ul ref={list} className="pointer-events-auto absolute left-1/2 top-1/2 hidden -translate-x-1/2 -translate-y-1/2 nav:flex">
          {nav.links.map((link, i) => {
            const previews = fine && "preview" in link;
            return (
              <li key={link.label}>
                <a
                  ref={(el) => void (links.current[i] = el)}
                  href={link.href}
                  onPointerEnter={(e) => e.pointerType === "mouse" && schedule(i)}
                  onFocus={() => schedule(i)}
                  onKeyDown={(e) => onLinkKey(e, i)}
                  aria-expanded={previews ? preview === i : undefined}
                  aria-controls={previews ? panelId : undefined}
                  className="group block px-[11px] py-3 text-[15px] font-medium no-underline"
                >
                  {/* Both labels share one grid cell, so the link is as wide as the wider of the two
                      and its neighbours never move. They roll together: English up, Chinese in. */}
                  <span className="grid justify-items-center overflow-hidden leading-[1.3]">
                    <span className="whitespace-nowrap transition-transform duration-[280ms] ease-settle [grid-area:1/1] group-hover:-translate-y-full group-focus-visible:-translate-y-full">
                      {link.label}
                    </span>
                    <span
                      lang="zh-Hans"
                      aria-hidden="true"
                      className="translate-y-full whitespace-nowrap transition-transform duration-[280ms] ease-settle [grid-area:1/1] group-hover:translate-y-0 group-focus-visible:translate-y-0"
                    >
                      {link.zh}
                    </span>
                  </span>
                </a>
              </li>
            );
          })}
          {/* The section on screen: a small gold arc under its link, below the label. */}
          <li aria-hidden="true" className="pointer-events-none absolute bottom-[2px] left-0">
            <svg
              viewBox="0 0 24 6"
              className={`block h-[6px] w-[24px] overflow-visible ease-settle ${arc.slide ? "transition-[transform,opacity] duration-500" : "transition-opacity duration-300"}`}
              style={{ transform: `translateX(${arc.x - 12}px)`, opacity: active === null ? 0 : 1 }}
            >
              <defs>
                <GoldGradient id={arcGradient} />
              </defs>
              <path d="M2 1.5Q12 7 22 1.5" fill="none" stroke={`url(#${arcGradient})`} strokeWidth="2.25" strokeLinecap="round" />
            </svg>
          </li>
        </ul>

        <div ref={right} className="pointer-events-auto flex items-center gap-4 transition-transform duration-[450ms] ease-settle" style={slide(-1)}>
          {/* Open now or when it opens next. Text from 1200px; the dot alone below that. */}
          <span className="flex items-center gap-2 text-[14px] font-medium" title={status?.text}>
            <span className={`relative block size-[9px] rounded-full ${!status ? "opacity-0" : status.open ? "bg-green" : "bg-current opacity-60"}`}>
              {status?.open && <span className="absolute inset-0 animate-ping rounded-full bg-green opacity-70" />}
            </span>
            <span className="hidden whitespace-nowrap xl:inline">{status?.text}</span>
            <span className="sr-only xl:hidden">{status?.text}</span>
          </span>

          {/* Register, with one thin gold ring 3px out that fills with progress through the page.
              Keyboard focus draws a separate solid outline outside the ring. */}
          <span ref={register} className="relative hidden nav:inline-flex [&_a:focus-visible]:outline-offset-[9px]">
            <ButtonLink link={nav.cta} size="sm" />
            <PillRing ref={ring} stroke={1.5} className="absolute -left-[4.5px] -top-[4.5px] h-[calc(100%+9px)] w-[calc(100%+9px)]" />
          </span>

          <button
            ref={menuButton}
            type="button"
            aria-expanded={menu}
            aria-controls="site-menu"
            aria-label={menu ? nav.menu.close : nav.menu.open}
            onClick={() => setMenu((m) => !m)}
            className="relative grid size-[44px] place-items-center rounded-full nav:hidden"
            style={menu ? { color: "var(--white)" } : undefined}
          >
            <span aria-hidden="true" className="absolute inset-0 rounded-full shadow-[inset_0_0_0_1.5px_currentColor] opacity-40" />
            <span aria-hidden="true" className={`absolute h-[2px] w-[18px] rounded bg-current transition-transform duration-300 ease-settle ${menu ? "rotate-45" : "-translate-y-[4px]"}`} />
            <span aria-hidden="true" className={`absolute h-[2px] w-[18px] rounded bg-current transition-transform duration-300 ease-settle ${menu ? "-rotate-45" : "translate-y-[4px]"}`} />
          </button>
        </div>
      </div>

      {/* The program preview: mouse only. Its content fades up 80ms after the panel starts to grow,
          and slides across when the pointer moves to another program link. */}
      <div
        ref={panel}
        id={panelId}
        role="region"
        aria-label={shownCard !== undefined ? programs.cards[shownCard]?.title : undefined}
        className={`pointer-events-auto absolute hidden text-navy nav:block ${
          panelOpen
            ? "translate-y-0 opacity-100 transition-[opacity,transform] delay-[80ms] duration-[260ms] ease-settle"
            : "invisible -translate-y-2 opacity-0 transition-[opacity,transform,visibility] duration-150 ease-settle"
        }`}
        style={{ top: PILL_TOP + PILL_H + INNER, left: `calc(var(--dx) + ${INNER}px)`, right: `calc(var(--dx) + ${INNER}px)` }}
      >
        {fine && (
          <div ref={slides} className="grid">
            {PREVIEWS.map(({ link, card: c }) => {
              const card = programs.cards[c];
              if (!card) return null;
              const here = order(link);
              const now = order(shown);
              const state = here === now ? "current" : here < now ? "before" : "after";
              return (
                <PanelSlide
                  key={link}
                  card={card}
                  state={state}
                  open={panelOpen}
                  linkRef={(el) => void (panelLinks.current[link] = el)}
                  onLinkKey={onPanelKey}
                  onLinkClick={closePreview}
                />
              );
            })}
          </div>
        )}
      </div>
    </nav>
  );
}
