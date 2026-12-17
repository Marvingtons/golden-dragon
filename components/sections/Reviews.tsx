import { HeroUnderline } from "@/components/gold/HeroUnderline";
import { Kicker } from "@/components/Kicker";
import { reviews } from "@/content/site";

/** Whether the section can render: switched on, with a real rating, count and three reviews. */
export const reviewsReady = () =>
  reviews.enabled && reviews.rating !== null && reviews.count !== null && reviews.items.length >= 3;

/**
 * What families say: the Google rating on the right, three review cards below, the first larger
 * and on navy. Every word comes from the Google Business profile, approved by the owner. Until
 * `reviews.enabled` is set with real reviews, this renders nothing at all.
 */
export function Reviews() {
  if (!reviewsReady()) return null;
  const [first, ...rest] = reviews.items.slice(0, 3);
  if (!first) return null;
  const initial = (name: string) => name.trim().charAt(0).toUpperCase();

  return (
    <section aria-labelledby="reviews-title" className="px-gutter py-[clamp(60px,10vh,120px)]">
      <div className="flex flex-wrap items-end justify-between gap-[30px]">
        <div>
          <div data-reveal>
            <Kicker parts={reviews.kicker} className="text-ink/70" />
          </div>
          <h2 id="reviews-title" data-reveal className="relative mt-[18px] text-[clamp(32px,4.2vw,62px)]">
            {reviews.title}{" "}
            <span data-underline-word className="inline-block">
              {reviews.highlight}
            </span>
            <HeroUnderline stroke={1} />
          </h2>
        </div>
        <div data-reveal className="flex items-center gap-4">
          <b className="font-display text-[clamp(44px,5vw,72px)] leading-none tracking-[-.04em]">{reviews.rating?.toFixed(1)}</b>
          <div>
            <div aria-hidden="true" className="text-[18px] tracking-[3px] text-gold-lo">
              ★★★★★
            </div>
            <small className="mt-1 block text-[13px] text-ink/70">
              {reviews.count} {reviews.countLabel}
            </small>
          </div>
        </div>
      </div>
      <div data-reveal-group className="mt-[clamp(30px,5vh,54px)] grid gap-[18px] nav:grid-cols-[1.25fr_1fr_1fr]">
        {[first, ...rest].map((r, i) => (
          <figure
            key={r.name}
            data-reveal
            data-dark={i === 0 || undefined}
            className={`flex min-h-[240px] flex-col gap-[18px] rounded-[24px] border p-7 transition-[transform,box-shadow] duration-500 ease-settle hover:-translate-y-1.5 hover:shadow-[0_26px_60px_rgba(20,32,59,.1)] ${
              i === 0 ? "border-navy bg-navy text-white" : "border-mist bg-white"
            }`}
          >
            <blockquote className={`flex-1 leading-[1.42] tracking-[-.01em] ${i === 0 ? "text-[clamp(20px,1.9vw,28px)]" : "text-[clamp(17px,1.5vw,22px)]"}`}>
              {r.quote}
            </blockquote>
            <figcaption className="flex items-center gap-3 text-[14px]">
              <i aria-hidden="true" className="grid size-[38px] place-items-center rounded-full bg-mist font-bold not-italic text-navy">
                {initial(r.name)}
              </i>
              <span>
                {r.name}
                <span className={`block text-[12.5px] ${i === 0 ? "text-white/70" : "text-ink/70"}`}>{r.detail}</span>
              </span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
