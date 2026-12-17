import type { ReactNode } from "react";

/** Navy blocks carry white text; light blocks carry ink. */
const tones = {
  navy: "bg-navy text-white",
  deep: "bg-navy-deep text-white",
  mist: "bg-mist text-ink",
};
const dark = new Set<keyof typeof tones>(["navy", "deep"]);

type BlockProps = {
  tone: keyof typeof tones;
  id?: string;
  ariaLabel?: string;
  children: ReactNode;
};

/** A rounded navy or mist block, inset from the page edges. */
export function Block({ tone, id, ariaLabel, children }: BlockProps) {
  return (
    // The id stays on the outer element, so anchors land right while the block is still rising.
    <section id={id} aria-label={ariaLabel} className="scroll-mt-[3vh] px-edge">
      <div
        data-reveal
        data-block
        data-dark={dark.has(tone) || undefined}
        className={`rounded-block px-5 py-[10vh] tablet:px-[4.5vw] ${tones[tone]}`}
      >
        {children}
      </div>
    </section>
  );
}
