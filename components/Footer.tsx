"use client";

import { useRef } from "react";
import { HanziFill } from "@/components/brand/Hanzi";
import { Logo } from "@/components/brand/Logo";
import { Motto } from "@/components/brand/Motto";
import { PendingText, SHOW_PENDING } from "@/components/Pending";
import { useLenisRef } from "@/components/SmoothScroll";
import { business, footer, type MaybeLink } from "@/content/site";
import { hoursLines } from "@/lib/hours";
import { gsap, MOTION, ScrollTrigger, useGSAP } from "@/lib/motion";

/** A footer link: a gold line draws in from the left under it on hover. */
const linkClass =
  "block w-fit pb-[1px] text-[15.5px] leading-[1.5] text-white/90 no-underline [background:linear-gradient(var(--gold),var(--gold))_0_100%/0_2px_no-repeat] transition-[background-size,color] duration-[350ms] ease-settle hover:text-white hover:[background-size:100%_2px] focus-visible:[background-size:100%_2px]";

function FootLink({ link, external = false }: { link: MaybeLink; external?: boolean }) {
  if (link.href === null) return SHOW_PENDING ? <span className="mb-[9px] block text-[15.5px]"><PendingText item={{ todo: `${link.label}: address to confirm` }} /></span> : null;
  const out = external || /^https?:/.test(link.href);
  return (
    <a href={link.href} className={`mb-[9px] ${linkClass} ${link.small ? "!text-[13.5px]" : ""}`} {...(out ? { target: "_blank", rel: "noopener" } : {})}>
      {link.label}
    </a>
  );
}

/**
 * The footer: deep navy with a rounded top. The HWGD mark with three red seals (信 律 强) stamping
 * in over the motto lockup, the link columns, the address, phone, email and hours (from business.hours),
 * then a giant faint mark cropped by the bottom edge under the bottom bar.
 */
export function Footer() {
  const root = useRef<HTMLElement>(null);
  const lenisRef = useLenisRef();

  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION, () => {
        const seals = root.current?.querySelectorAll("[data-stamp]");
        if (!seals?.length) return;
        gsap.set(seals, { opacity: 0, scale: 1.7, rotate: -10 });
        const st = ScrollTrigger.create({
          trigger: root.current,
          start: "top 85%",
          once: true,
          onEnter: () =>
            void gsap.to(seals, { opacity: 1, scale: 1, rotate: 0, duration: 0.45, ease: "back.out(2.4)", stagger: 0.22, delay: 0.4 }),
        });
        return () => st.kill();
      });
    },
    { scope: root },
  );

  const toTop = () => {
    const lenis = lenisRef?.current;
    if (lenis) lenis.scrollTo(0, { duration: 1.2 });
    else window.scrollTo({ top: 0, behavior: matchMedia(MOTION).matches ? "smooth" : "auto" });
  };

  return (
    <footer
      ref={root}
      data-dark
      className="relative mt-[clamp(40px,7vh,90px)] overflow-hidden rounded-t-[36px] bg-navy-deep pt-[clamp(50px,8vh,96px)] text-white"
    >
      <div className="mx-auto grid w-[min(1240px,88vw)] grid-cols-2 gap-[clamp(24px,3.5vw,60px)] nav:grid-cols-[minmax(0,5fr)_repeat(3,minmax(0,2.4fr))]">
        <div className="col-span-2 nav:col-span-1">
          <a href="/" aria-label={business.alternateName} className="block w-[min(250px,60vw)]">
            <Logo variant="mark" tone="white" decorative className="w-full" />
          </a>
          <ul className="mt-[26px] flex flex-wrap gap-4">
            {footer.seals.map((m) => (
              <li key={m.char} className="flex items-center gap-[9px] text-[11px] uppercase tracking-[.24em] text-white/80">
                <span data-stamp className="grid size-[28px] place-items-center rounded-[6px] bg-[var(--seal)] text-white">
                  <HanziFill char={m.char} className="size-[70%]" />
                </span>
                {m.label}
              </li>
            ))}
          </ul>
          <Motto size="sm" className="mt-[30px]" />
        </div>

        {footer.columns.map((col) => (
          <nav key={col.title} aria-label={col.title}>
            <h2 className="mb-[18px] font-body text-[11px] font-semibold uppercase leading-none tracking-[.26em] text-white/60">{col.title}</h2>
            {col.links.map((l) => (
              <FootLink key={l.label} link={l as MaybeLink} />
            ))}
          </nav>
        ))}

        <div>
          <h2 className="mb-[18px] font-body text-[11px] font-semibold uppercase leading-none tracking-[.26em] text-white/60">{footer.findUs}</h2>
          <address className="not-italic">
            <a href={business.mapsUrl} target="_blank" rel="noopener" className={`mb-[9px] ${linkClass}`}>
              {business.street}
              <br />
              {business.city}, {business.region} {business.postalCode}
            </a>
            <a href={business.phoneHref} className={`mb-[9px] ${linkClass}`}>
              {business.phone}
            </a>
            <a href={`mailto:${business.email}`} className={`mb-[9px] ${linkClass}`}>
              {business.email}
            </a>
          </address>
          <p className="mb-[9px] mt-[14px] text-[15.5px] leading-[1.5] text-white/70">
            {hoursLines.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </p>
          <FootLink link={footer.instagram} external />
        </div>
      </div>

      {/* The giant mark, faint, cropped by the bottom edge. */}
      <div aria-hidden="true" className="pointer-events-none mx-auto mt-10 w-[min(1240px,88vw)] opacity-[.07] nav:mt-[clamp(8px,2vh,28px)] nav:translate-y-[34%]">
        <Logo variant="mark" decorative className="w-full" />
      </div>

      <div className="relative py-[18px] text-[13px] text-white/60 nav:absolute nav:inset-x-0 nav:bottom-0">
        <div className="mx-auto flex w-[min(1240px,88vw)] flex-wrap justify-between gap-5">
          <span>{footer.copyright}</span>
          <span className="flex flex-wrap gap-[22px]">
            {footer.privacy.href !== null ? (
              <a href={footer.privacy.href} className="text-white/80 no-underline hover:text-white">
                {footer.privacy.label}
              </a>
            ) : (
              SHOW_PENDING && <PendingText item={{ todo: "Privacy: page to come" }} />
            )}
            <button type="button" onClick={toTop} className="text-white/80 hover:text-white">
              {footer.top} <span aria-hidden="true">↑</span>
            </button>
          </span>
        </div>
      </div>
    </footer>
  );
}
