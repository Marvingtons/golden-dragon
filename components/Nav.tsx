"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/brand/Logo";
import { ButtonLink } from "@/components/ButtonLink";
import { Clip } from "@/components/Clip";
import { drawPill, PillRing } from "@/components/gold/PillRing";
import { GoldGradient } from "@/components/gold/GoldGradient";
import { useLenisRef } from "@/components/SmoothScroll";
import { nav, programs } from "@/content/site";
import { openStatus, type OpenStatus } from "@/lib/hours";
import { FINE, gsap, IRIS, motionOK, ScrollTrigger, useGSAP } from "@/lib/motion";

/** The bar's height, and the pill inside it: PILL_TOP from the top, PILL_H tall. */
const BAR = 84;
const PILL_TOP = 12;
const PILL_H = 60;
/** How far the pill grows downward for a program preview. */
const PANEL = 232;
/** The background layer's height: tall enough for the open panel. */
const LAYER = BAR + PANEL + 24;
/** Padding inside the pill's ends. */
const INNER = 14;
/** The mark shrinks to this in the pill: 44px tall at the top, 34px in the pill. */
const MARK_SCALE = 34 / 44;
/** Pixels of scroll before the bar condenses into the pill. */
const CONDENSE = 80;
/** Hover preview open delay, ms. */
const OPEN_DELAY = 120;

/** The program card a nav link previews, if any. */
const previewOf = (i: number | null): number | undefined => {
  const link = i === null ? undefined : nav.links[i];
  return link && "preview" in link ? link.preview : undefined;
};

/** Behind the transparent bar: navy fading down to nothing. */
const SCRIM =
  "linear-gradient(to bottom, color-mix(in srgb, var(--navy) 70%, transparent), color-mix(in srgb, var(--navy) 28%, transparent) 55%, transparent)";

/** Section anchors on the home page ("/#programs") also work from the inner pages. */
const rooted = (href: string) => (href.startsWith("#") ? `/${href}` : href);

function Arrow() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="size-[1em] shrink-0 transition-transform duration-300 ease-settle group-hover/arrow:translate-x-1">
      <path d="M2 8h11M9 3.5 13.5 8 9 12.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * The site nav, one element in two states. At the top of the home page it is a full-width
 * transparent bar over the hero: white mark, links in the middle, the open-now chip and Register on
 * the right. After 80px of scroll (and always on the inner pages) its background closes into a
 * floating light pill around the same content: the background is one clip-path layer, and the
 * left and right clusters glide in by transform, so nothing on the page reflows.
 *
 * On a mouse, hovering or focusing a program link grows the pill downward into a preview panel
 * (its clip and one line of copy). The gold arc under the links marks the section on screen; the
 * gold pill around Register fills with progress through the page. Below 901px: mark, status dot,
 * and a menu button that opens a full-screen menu through a circle.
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
  const panelLink = useRef<HTMLAnchorElement>(null);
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
  const [arcX, setArcX] = useState(0);
  const [status, setStatus] = useState<OpenStatus | null>(null);
  const [fine, setFine] = useState(false);
  /** False until the pill has been measured: no transitions before then, so nothing glides in on load. */
  const [ready, setReady] = useState(false);

  const pill = (!home || scrolled || preview !== null) && !menu;
  const card = shown !== null ? programs.cards[previewOf(shown) ?? -1] : undefined;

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

  // Where the pill's ends fall, and how far each cluster slides in to meet them.
  useEffect(() => {
    const el = root.current;
    const r = row.current;
    const l = left.current;
    const ul = list.current;
    const rt = right.current;
    if (!el || !r || !l || !ul || !rt) return;
    const measure = () => {
      const width = el.clientWidth;
      const pad = parseFloat(getComputedStyle(r).paddingLeft) || 0;
      const linksWidth = ul.offsetWidth;
      const side = Math.max(l.offsetWidth * MARK_SCALE, rt.offsetWidth) + 28 + INNER;
      const dx = linksWidth > 0 ? Math.max(12, (width - linksWidth - 2 * side) / 2) : 12;
      el.style.setProperty("--dx", `${dx}px`);
      el.style.setProperty("--slide", `${Math.max(0, dx + INNER - pad)}px`);
    };
    measure();
    const frame = requestAnimationFrame(() => setReady(true));
    const ro = new ResizeObserver(measure);
    [el, ul, rt].forEach((n) => ro.observe(n));
    void document.fonts.ready.then(measure);
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
    };
  }, []);

  // The gold arc slides under the link for the section on screen.
  useEffect(() => {
    if (active === null) return;
    const place = () => {
      const a = links.current[active];
      if (a) setArcX(a.offsetLeft + a.offsetWidth / 2);
    };
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [active]);

  // Scroll: condense past 80px, fill the Register ring with page progress, and track which
  // linked section is on screen. Runs with reduced motion too: it follows the reader's scrolling.
  useGSAP(
    () => {
      const sync = (self: ScrollTrigger) => {
        drawPill(ring.current, self.progress);
        setScrolled(self.scroll() > CONDENSE);
      };
      ScrollTrigger.create({ start: 0, end: "max", onUpdate: sync, onRefresh: sync });
      setActive(null);
      if (!home) return;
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
    openTimer.current = window.setTimeout(() => {
      setShown(i);
      setPreview(i);
    }, OPEN_DELAY);
  };
  const closePreview = () => {
    window.clearTimeout(openTimer.current);
    setPreview(null);
  };
  useEffect(() => () => window.clearTimeout(openTimer.current), []);

  /** Focusable things after link i in the bar, for leaving the panel forward. */
  const after = (i: number) => links.current[i + 1] ?? register.current?.querySelector("a") ?? null;

  const onLinkKey = (e: KeyboardEvent<HTMLAnchorElement>, i: number) => {
    if (e.key === "Tab" && !e.shiftKey && preview === i && panelLink.current) {
      e.preventDefault();
      panelLink.current.focus();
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

  const panelOpen = preview !== null;
  const clip = !pill
    ? `inset(0px 0px ${LAYER - BAR}px 0px round 0px)`
    : `inset(${PILL_TOP}px var(--dx) ${LAYER - PILL_TOP - PILL_H - (panelOpen ? PANEL : 0)}px var(--dx) round ${panelOpen ? 26 : 30}px)`;
  const edge = !pill
    ? `inset(0px 0px ${LAYER - BAR}px 0px round 0px)`
    : `inset(${PILL_TOP - 1}px calc(var(--dx) - 1px) ${LAYER - PILL_TOP - PILL_H - 1 - (panelOpen ? PANEL : 0)}px calc(var(--dx) - 1px) round ${panelOpen ? 27 : 31}px)`;
  const slide = (dir: 1 | -1) => ({ transform: pill ? `translateX(calc(var(--slide) * ${dir}))` : "translateX(0px)" });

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
      className={`pointer-events-none fixed inset-x-0 top-0 z-50 transition-colors duration-500 ease-settle ${
        pill ? "text-navy" : "text-white"
      } ${ready ? "" : "[&_*]:!transition-none"}`}
      style={{ height: BAR }}
    >
      {/* Over the hero: a soft navy scrim keeps the white mark and links readable on a bright photo. */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-[170px] transition-opacity duration-500 ease-settle"
        style={{ opacity: pill || menu ? 0 : 1, backgroundImage: SCRIM }}
      />
      {/* The pill: a hairline edge, then the light translucent fill. Clip-path, opacity and blur
          animate; the layer itself never changes size. */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 bg-navy/[.12] transition-[clip-path,opacity] duration-500 ease-settle"
        style={{ height: LAYER, clipPath: edge, opacity: pill ? 1 : 0 }}
      />
      <div
        aria-hidden="true"
        className={`absolute inset-x-0 top-0 bg-paper/[.86] transition-[clip-path,opacity,backdrop-filter] duration-500 ease-settle ${
          pill ? "pointer-events-auto" : ""
        }`}
        style={{ height: LAYER, clipPath: clip, opacity: pill ? 1 : 0, backdropFilter: pill ? "blur(16px)" : "blur(0px)" }}
      />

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

      <div ref={row} className="relative flex h-full items-center justify-between px-5 nav:px-8">
        <div ref={left} className="pointer-events-auto transition-transform duration-500 ease-settle" style={slide(1)}>
          <Link
            href={nav.brand.href}
            data-nav-logo
            aria-label={nav.brand.label}
            onClick={() => setMenu(false)}
            className="block origin-left transition-[transform,color] duration-500 ease-settle"
            style={{ transform: pill ? `scale(${MARK_SCALE})` : "scale(1)" }}
          >
            {/* Mark only: the full logo's text lines are unreadable at nav size. */}
            <Logo variant="mark" tone={pill ? "navy" : "white"} className="h-[44px] w-auto !text-current" />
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
                  {/* The English label rolls up and the Chinese rolls in under it. */}
                  <span className="relative block overflow-hidden leading-[1.3]">
                    <span className="block transition-transform duration-[450ms] ease-settle group-hover:-translate-y-full group-focus-visible:-translate-y-full">
                      {link.label}
                    </span>
                    <span
                      lang="zh-Hans"
                      aria-hidden="true"
                      className="absolute inset-0 translate-y-full text-center transition-transform duration-[450ms] ease-settle group-hover:translate-y-0 group-focus-visible:translate-y-0"
                    >
                      {link.zh}
                    </span>
                  </span>
                </a>
              </li>
            );
          })}
          {/* The section on screen: a small gold arc that slides between links. */}
          <li aria-hidden="true" className="pointer-events-none absolute bottom-[3px] left-0">
            <svg
              viewBox="0 0 28 8"
              className="block h-[8px] w-[28px] overflow-visible transition-[transform,opacity] duration-500 ease-settle"
              style={{ transform: `translateX(${arcX - 14}px)`, opacity: active === null ? 0 : 1 }}
            >
              <defs>
                <GoldGradient id={arcGradient} />
              </defs>
              <path d="M2 2Q14 9 26 2" fill="none" stroke={`url(#${arcGradient})`} strokeWidth="2.5" strokeLinecap="round" />
            </svg>
          </li>
        </ul>

        <div ref={right} className="pointer-events-auto flex items-center gap-4 transition-transform duration-500 ease-settle" style={slide(-1)}>
          {/* Open now or when it opens next. Text from 1200px; the dot alone below that. */}
          <span className="flex items-center gap-2 text-[14px] font-medium" title={status?.text}>
            <span className={`relative block size-[9px] rounded-full ${!status ? "opacity-0" : status.open ? "bg-green" : "bg-current opacity-40"}`}>
              {status?.open && <span className="absolute inset-0 animate-ping rounded-full bg-green opacity-70" />}
            </span>
            <span className="hidden whitespace-nowrap xl:inline">{status?.text}</span>
            <span className="sr-only xl:hidden">{status?.text}</span>
          </span>

          {/* Register, ringed in gold that fills with progress through the page. */}
          <span ref={register} className="relative hidden nav:inline-flex">
            <ButtonLink link={nav.cta} size="sm" />
            <PillRing ref={ring} track stroke={2} className="absolute -left-[5px] -top-[5px] h-[calc(100%+10px)] w-[calc(100%+10px)]" />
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

      {/* The program preview: mouse only, inside the pill as it grows downward. */}
      <div
        ref={panel}
        id={panelId}
        role="region"
        aria-label={card?.title}
        className={`pointer-events-auto absolute hidden text-navy transition-[opacity,transform] duration-300 ease-settle nav:block ${
          panelOpen ? "translate-y-0 opacity-100 delay-100" : "invisible -translate-y-2 opacity-0"
        }`}
        style={{ top: PILL_TOP + PILL_H, left: `calc(var(--dx) + ${INNER}px)`, right: `calc(var(--dx) + ${INNER}px)`, height: PANEL - INNER }}
      >
        {card && (
          <div className="grid h-full grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] gap-6 border-t border-navy/10 pt-[14px]">
            <div data-cursor="play" className="relative overflow-hidden rounded-[16px] bg-navy">
              {panelOpen && card.clip && <Clip key={card.clip} src={card.clip} className="absolute inset-0" />}
            </div>
            <div className="flex flex-col justify-between py-1 pr-2">
              <div>
                <span className="lab block text-navy/60">{card.title}</span>
                <p className="mt-2 text-[17px] leading-[1.35]">{card.body}</p>
              </div>
              <a
                ref={panelLink}
                href={rooted(card.link.href)}
                onKeyDown={onPanelKey}
                onClick={closePreview}
                className="group/arrow inline-flex items-center gap-2 self-start py-2 text-[16px] font-semibold no-underline"
              >
                {card.link.label}
                <Arrow />
              </a>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
