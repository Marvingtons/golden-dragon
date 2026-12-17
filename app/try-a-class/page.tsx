import type { Metadata } from "next";
import { ButtonLink } from "@/components/ButtonLink";
import { Questions } from "@/components/sections/Questions";
import { business, isPending, pages, questions, visit } from "@/content/site";

export const metadata: Metadata = { ...pages.tryAClass, alternates: { canonical: "/try-a-class" } };

/** FAQPage data from the questions that have real answers only. */
const faq = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: questions.items
    .filter((q) => !isPending(q.a))
    .map((q) => ({ "@type": "Question", name: q.q, acceptedAnswer: { "@type": "Answer", text: q.a as string } })),
};

/**
 * Book a tour, try a class. The questions block sits above the booking form.
 * TODO: the booking form itself does not exist yet; until it does, the page offers registration
 * and the phone number.
 */
export default function TryAClassPage() {
  return (
    <main className="px-gutter pb-[10vh] pt-[max(140px,18vh)]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faq).replace(/</g, "\\u003c") }} />
      <h1 className="text-[clamp(44px,8.2vw,150px)] tracking-[-.045em]">{pages.tryAClass.title}</h1>
      <p className="mt-6 max-w-[30em] text-[clamp(17px,1.5vw,21px)] leading-[1.5] text-ink/80">{pages.tryAClass.description}</p>

      <div className="mt-[clamp(60px,10vh,120px)]">
        <Questions />
      </div>

      <section aria-label="Book" className="mt-[clamp(60px,10vh,120px)] flex flex-wrap gap-3">
        <ButtonLink link={visit.register} />
        <ButtonLink link={{ label: `Call ${business.phone}`, href: business.phoneHref }} tone="ghost" />
      </section>
    </main>
  );
}
