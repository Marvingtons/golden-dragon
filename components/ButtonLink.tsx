import type { Link } from "@/content/site";

// 19px bold is WCAG "large text": white on the brand orange is 3.35:1, which passes AA only at
// that size, so primary labels never go smaller.
const face =
  "inline-flex items-center gap-[10px] rounded-full text-[19px] font-bold transition-transform duration-200 ease-settle group-active/btn:scale-[.95]";
const tones = {
  /** Primary: orange with white text. */
  solid: "bg-orange text-white",
  /** Secondary: an outline in the section's own text color. */
  ghost: "bg-transparent text-current shadow-[inset_0_0_0_2px_currentColor]",
};
const sizes = { md: "min-h-[50px] px-6", sm: "min-h-[44px] px-5" };

type ButtonLinkProps = {
  link: Link;
  tone?: keyof typeof tones;
  size?: keyof typeof sizes;
};

/**
 * A pill button. Its arrow slides on hover and it compresses slightly on press. With a mouse it
 * also leans up to 6px toward the pointer (Cursor, through data-magnetic): the lean moves the
 * outer link, the press scales the face inside it, so the two never fight over one transform.
 */
export function ButtonLink({ link, tone = "solid", size = "md" }: ButtonLinkProps) {
  return (
    <a href={link.href} data-magnetic className="group/btn inline-flex rounded-full no-underline">
      <span className={`${face} ${tones[tone]} ${sizes[size]}`}>
        {link.label}
        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          className="-mr-1 size-[.8em] shrink-0 transition-transform duration-300 ease-settle group-hover/btn:translate-x-[5px] group-focus-visible/btn:translate-x-[5px]"
        >
          <path d="M2 8h11M9 3.5 13.5 8 9 12.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    </a>
  );
}
