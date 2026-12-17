import { nextStep } from "@/content/site";

/** A quiet "Book a tour →" text link, closing a section. */
export function NextStep({ className = "" }: { className?: string }) {
  return (
    <div className={`px-gutter ${className}`}>
      <a href={nextStep.href} className="group inline-flex items-center gap-2 text-[17px] font-semibold text-current no-underline">
        <span className="[background:linear-gradient(var(--gold),var(--gold))_0_100%/0_2px_no-repeat] transition-[background-size] duration-300 ease-settle group-hover:[background-size:100%_2px] group-focus-visible:[background-size:100%_2px]">
          {nextStep.label}
        </span>
        <span aria-hidden="true" className="transition-transform duration-300 ease-settle group-hover:translate-x-1">
          →
        </span>
      </a>
    </div>
  );
}
