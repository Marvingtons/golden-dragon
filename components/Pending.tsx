import type { MaybeLink, MaybeText, Pending as PendingT } from "@/content/site";

/**
 * Anything the owner still has to supply (marked `{ todo }` or `href: null` in content/site.ts).
 * In development it shows as an amber placeholder so it is easy to spot; in production it is left
 * out, so no placeholder can ever ship.
 */
export const SHOW_PENDING = process.env.NODE_ENV !== "production";

const amber = "rounded-[4px] bg-[#fff3cf] px-[5px] not-italic text-[#8a5208]";

/** The placeholder itself, development only. */
export function PendingText({ item }: { item: PendingT }) {
  if (!SHOW_PENDING) return null;
  return <em className={amber}>{item.todo}</em>;
}

/** Text, or its placeholder. */
export function Text({ value }: { value: MaybeText }) {
  return typeof value === "string" ? <>{value}</> : <PendingText item={value} />;
}

/** True when this item can show: always in development, only once answered in production. */
export const shows = (value: MaybeText | MaybeLink) =>
  SHOW_PENDING || (typeof value === "string" ? true : "href" in value ? value.href !== null : false);
