"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { useLenisRef } from "@/components/SmoothScroll";
import { team, teamFilters, teamPage, type Teacher, type TeamTag } from "@/content/team";
import { gsap, MOTION, ScrollTrigger, useGSAP } from "@/lib/motion";

/** Dark gold for the credential line: gold-lo pulled toward ink so the small capitals read on paper. */
const CRED = "text-[color-mix(in_srgb,var(--gold-lo)_62%,var(--ink))]";

function Card({ t, dim, onOpen }: { t: Teacher; dim: boolean; onOpen: (t: Teacher, el: HTMLButtonElement) => void }) {
  return (
    <li
      data-card
      className={`w-[62vw] shrink-0 snap-start transition-[opacity,filter] duration-500 ease-settle nav:w-auto nav:[&:nth-child(5n+2)]:mt-10 nav:[&:nth-child(5n+4)]:mt-10 ${
        dim ? "opacity-[.22] grayscale" : ""
      }`}
    >
      <button
        type="button"
        onClick={(e) => onOpen(t, e.currentTarget)}
        aria-haspopup="dialog"
        aria-label={`${teamPage.open} ${t.name}, ${t.role}`}
        tabIndex={dim ? -1 : 0}
        className="group block w-full text-left"
      >
        <span data-card-frame className="relative block aspect-[3/4] overflow-hidden rounded-[20px] bg-mist">
          <Image
            src={t.photo}
            alt=""
            fill
            sizes="(min-width: 901px) 18vw, 62vw"
            className="object-cover object-[50%_22%] transition-transform duration-700 ease-settle group-hover:scale-[1.06] group-focus-visible:scale-[1.06]"
          />
          <span
            aria-hidden="true"
            className="absolute bottom-3 right-3 grid size-9 scale-50 place-items-center rounded-full bg-gold text-[22px] font-medium leading-none text-navy opacity-0 transition-[opacity,transform] duration-300 ease-settle group-hover:scale-100 group-hover:opacity-100 group-focus-visible:scale-100 group-focus-visible:opacity-100"
          >
            +
          </span>
        </span>
        <span className="mt-4 block w-fit pb-[2px] font-display text-[clamp(20px,1.6vw,24px)] font-medium leading-tight tracking-[-.02em] [background:linear-gradient(var(--gold),var(--gold))_0_100%/0_2px_no-repeat] transition-[background-size] duration-500 ease-settle group-hover:[background-size:100%_2px] group-focus-visible:[background-size:100%_2px]">
          {t.name}
        </span>
        <span className="mt-1 block text-[14.5px] leading-[1.4] text-ink/75">{t.role}</span>
        {t.cred && <span className={`mt-2 block text-[11px] font-semibold uppercase leading-[1.4] tracking-[.14em] ${CRED}`}>{t.cred}</span>}
      </button>
    </li>
  );
}

/** The drawer: navy, from the right. Escape, the close button and the scrim close it. Focus is trapped while open and returns to the card. */
function Drawer({ t, onClose }: { t: Teacher | null; onClose: () => void }) {
  const panel = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const open = t !== null;

  useEffect(() => {
    if (!open) return;
    closeBtn.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== "Tab" || !panel.current) return;
      const items = panel.current.querySelectorAll<HTMLElement>('button, a[href], [tabindex]:not([tabindex="-1"])');
      const first = items[0];
      const last = items[items.length - 1];
      if (!first || !last) return;
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <div className={`fixed inset-0 z-[70] ${open ? "" : "pointer-events-none"}`} aria-hidden={!open}>
      <div
        onClick={onClose}
        className={`absolute inset-0 bg-navy-deep/60 transition-opacity duration-500 ease-settle ${open ? "opacity-100" : "opacity-0"}`}
      />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-name"
        data-dark
        data-lenis-prevent
        className={`absolute inset-y-0 right-0 flex w-[min(560px,100vw)] flex-col overflow-y-auto bg-navy text-white shadow-[-30px_0_80px_rgba(14,23,48,.35)] transition-transform duration-[600ms] ease-iris ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {t && (
          <>
            <div className="relative aspect-[4/3] shrink-0 overflow-hidden bg-navy-soft">
              <Image src={t.photo} alt={`${t.name}, ${t.role}`} fill sizes="560px" className="object-cover object-[50%_25%]" />
              <div className="absolute inset-0 bg-[linear-gradient(to_top,var(--navy),transparent_45%)]" />
            </div>
            <div className="px-[clamp(24px,4vw,44px)] pb-12">
              <h2 id="drawer-name" className="-mt-6 text-[clamp(34px,4vw,52px)]">
                {t.name}
              </h2>
              <p className="mt-2 text-[12px] font-semibold uppercase tracking-[.2em] text-gold-hi">{t.role}</p>
              {t.bio && <p className="mt-6 text-[18px] leading-[1.55] text-white/90">{t.bio}</p>}
              {t.facts && t.facts.length > 0 && (
                <ul className="mt-6 grid gap-3 border-t border-white/15 pt-6">
                  {t.facts.map((f) => (
                    <li key={f} className="relative pl-5 text-[15.5px] leading-[1.5] text-white/80">
                      <span aria-hidden="true" className="absolute left-0 top-[.6em] size-[7px] rounded-full bg-gold" />
                      {f}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </>
        )}
        <button
          ref={closeBtn}
          type="button"
          onClick={onClose}
          tabIndex={open ? 0 : -1}
          aria-label={teamPage.close}
          className="absolute right-4 top-4 grid size-11 place-items-center rounded-full bg-navy/70 text-white backdrop-blur hover:bg-navy"
        >
          <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4">
            <path d="M3 3l10 10M13 3 3 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </button>
      </div>
    </div>
  );
}

/**
 * The team wall: ten teachers, five to a row with the 2nd and 4th columns pushed down, as real
 * buttons. Each card wipes in from the top, staggered. Filter chips dim the others to 22% and grey
 * them out; nothing reflows. A card opens the drawer. Below 901px the wall is a horizontal
 * scroll-snap row.
 */
export function TeamWall() {
  const root = useRef<HTMLDivElement>(null);
  const lenisRef = useLenisRef();
  const [filter, setFilter] = useState<TeamTag | "all">("all");
  const [open, setOpen] = useState<Teacher | null>(null);
  const opener = useRef<HTMLButtonElement | null>(null);

  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION, () => {
        const frames = gsap.utils.toArray<HTMLElement>("[data-card-frame]", root.current);
        gsap.set(frames, { clipPath: "inset(0% 0% 100% 0% round 20px)" });
        const st = ScrollTrigger.create({
          trigger: root.current?.querySelector("ul[data-wall]"),
          start: "top 80%",
          once: true,
          onEnter: () =>
            void gsap.to(frames, { clipPath: "inset(0% 0% 0% 0% round 20px)", duration: 1.1, ease: "power4.inOut", stagger: 0.09, clearProps: "clipPath" }),
        });
        return () => st.kill();
      });
    },
    { scope: root },
  );

  const onOpen = useCallback((t: Teacher, el: HTMLButtonElement) => {
    opener.current = el;
    setOpen(t);
  }, []);
  const onClose = useCallback(() => {
    setOpen(null);
    opener.current?.focus();
  }, []);

  // Lock the page while the drawer is open.
  useEffect(() => {
    if (!open) return;
    const lenis = lenisRef?.current;
    lenis?.stop();
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = "hidden";
    return () => {
      html.style.overflow = prev;
      lenis?.start();
    };
  }, [open, lenisRef]);

  return (
    <div ref={root}>
      <div role="group" aria-label={teamPage.filterLabel} className="flex flex-wrap gap-2">
        {teamFilters.map((f) => (
          <button
            key={f.id}
            type="button"
            aria-pressed={filter === f.id}
            onClick={() => setFilter(f.id)}
            className={`min-h-[40px] rounded-full border-[1.5px] px-[15px] text-[14px] font-semibold transition-colors duration-200 ${
              filter === f.id ? "border-navy bg-navy text-white" : "border-navy/25 text-navy hover:border-navy"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>
      <ul
        data-wall
        data-lenis-prevent-horizontal
        className="-mx-gutter mt-10 flex scroll-pl-[var(--gutter)] snap-x snap-mandatory gap-4 overflow-x-auto px-gutter pb-14 [scrollbar-width:none] nav:mx-0 nav:grid nav:grid-cols-5 nav:gap-x-[clamp(14px,1.6vw,26px)] nav:gap-y-12 nav:overflow-visible nav:px-0"
      >
        {team.map((t) => (
          <Card key={t.slug} t={t} dim={filter !== "all" && !t.tags.includes(filter)} onOpen={onOpen} />
        ))}
      </ul>
      <Drawer t={open} onClose={onClose} />
    </div>
  );
}
