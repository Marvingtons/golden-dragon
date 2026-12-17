"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { Block } from "@/components/Block";
import { classes } from "@/content/site";
import { gsap, ScrollTrigger, useScene } from "@/lib/motion";

/** Preview surface for classes without a photo, by position in the list. */
const tones = ["bg-navy text-white", "bg-navy-soft text-white"];

/** Space between the pointer and the preview. */
const GAP = 28;

export function Classes() {
  const list = useRef<HTMLUListElement>(null);
  const peek = useRef<HTMLDivElement>(null);
  const [hovering, setHovering] = useState(false);
  // Stays on the last class hovered, so the frame keeps its picture while it fades out.
  const [shown, setShown] = useState(0);
  // Photos are fetched when the list comes near, so the first hover is not blank.
  const [near, setNear] = useState(false);

  useScene(list, {
    // The preview follows the pointer.
    wide: () => {
      const ul = list.current;
      const frame = peek.current;
      if (!ul || !frame) return;
      ScrollTrigger.create({ trigger: ul, start: "top 150%", once: true, onEnter: () => setNear(true) });

      const x = gsap.quickTo(frame, "x", { duration: 0.5, ease: "power3" });
      const y = gsap.quickTo(frame, "y", { duration: 0.5, ease: "power3" });
      // Sits to the right of the pointer, or to the left where the window runs out of room.
      const position = (e: PointerEvent): [number, number] => {
        const right = e.clientX + GAP;
        const fits = right + frame.offsetWidth < document.documentElement.clientWidth;
        return [fits ? right : e.clientX - GAP - frame.offsetWidth, e.clientY - frame.offsetHeight / 2];
      };
      const enter = (e: PointerEvent) => {
        const [px, py] = position(e);
        x(px, px);
        y(py, py);
      };
      const move = (e: PointerEvent) => {
        const [px, py] = position(e);
        x(px);
        y(py);
      };
      ul.addEventListener("pointerenter", enter);
      ul.addEventListener("pointermove", move);
      return () => {
        ul.removeEventListener("pointerenter", enter);
        ul.removeEventListener("pointermove", move);
      };
    },
  });

  return (
    <>
      <Block tone="mist" id="classes" ariaLabel={classes.ariaLabel}>
        <ul ref={list} className="columns-1 gap-x-[6vw] tablet:columns-2">
          {classes.items.map((item, i) => (
            <li
              key={item.name}
              onPointerEnter={(e) => {
                if (e.pointerType !== "mouse") return;
                setShown(i);
                setHovering(true);
              }}
              onPointerLeave={() => setHovering(false)}
              className="group flex break-inside-avoid items-baseline justify-between gap-6 py-[1.3vh]"
            >
              <span className="font-display text-[clamp(22px,2.3vw,42px)] font-medium leading-[1.1] tracking-[-.035em] transition-transform duration-500 ease-settle anim:wide:group-hover:translate-x-3">
                {item.name}
              </span>
              <span className="whitespace-nowrap text-[15px]">{item.category}</span>
            </li>
          ))}
        </ul>
      </Block>

      {/* Outside the block: a fixed element inside it would move with the block's entrance. */}
      <div
        ref={peek}
        data-peek
        aria-hidden="true"
        className={`lab pointer-events-none fixed left-0 top-0 z-40 hidden h-[260px] w-[200px] items-end overflow-hidden rounded-photo p-[14px] transition-opacity duration-[250ms] ease-[ease] anim:wide:flex ${
          hovering ? "opacity-100" : "opacity-0"
        } ${tones[shown % tones.length]}`}
      >
        {near &&
          classes.items.map(
            (item, i) =>
              item.preview && (
                <Image
                  key={item.name}
                  src={item.preview}
                  alt=""
                  fill
                  sizes={classes.previewSizes}
                  className={`object-cover ${i === shown ? "" : "invisible"}`}
                />
              ),
          )}
        {!classes.items[shown]?.preview && classes.previewLabel}
      </div>
    </>
  );
}
