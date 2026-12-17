import { business, nav } from "@/content/site";

/**
 * Opening hours: one source (business.hours in content/site.ts) behind the nav's chip, the closing
 * block's status pill and week chart, and the footer. Worked out in the school's time zone, on the
 * client only, so the server and the first client render match.
 */

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] as const;
export const SHORT_DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;
/** The week chart runs Monday to Sunday. */
export const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0] as const;

type Hours = (typeof business.hours)[number];

/** "18:00" to minutes after midnight. */
const toMinutes = (t: string) => {
  const [h = 0, m = 0] = t.split(":").map(Number);
  return h * 60 + m;
};

/** Minutes after midnight to "6:00 PM". */
export const clock = (min: number) => {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
};
/** Minutes after midnight to "6 PM", or "9:30 AM" when not on the hour. */
export const shortClock = (min: number) => clock(min).replace(":00", "");

export type DayHours = { opens: number; closes: number; pickup: boolean };

const hoursOn = (day: number): Hours | undefined =>
  business.hours.find((h) => (h.days as readonly string[]).includes(DAYS[day] ?? ""));

/** A weekday's hours in minutes after midnight, or null when closed. 0 is Sunday. */
export function dayHours(day: number): DayHours | null {
  const h = hoursOn(day);
  return h ? { opens: toMinutes(h.opens), closes: toMinutes(h.closes), pickup: "pickup" in h && Boolean(h.pickup) } : null;
}

/**
 * The time to work from. `?now=` overrides it for testing the opening and closing moments, as
 * an ISO time with its offset, e.g. ?now=2026-12-18T17:59-08:00.
 */
export function currentTime(): Date {
  if (typeof window !== "undefined") {
    const forced = new URLSearchParams(window.location.search).get("now");
    if (forced) {
      const d = new Date(forced);
      if (!Number.isNaN(d.getTime())) return d;
    }
  }
  return new Date();
}

/** The weekday index and minutes after midnight, now, in the school's time zone. */
export function localNow(now: Date = currentTime()) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: nav.status.timeZone,
    weekday: "long",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  const day = DAYS.indexOf(get("weekday") as (typeof DAYS)[number]);
  return { day: Math.max(0, day), minutes: Number(get("hour")) * 60 + Number(get("minute")) };
}

type Next = { ahead: number; day: number; opens: number };

/** Open now (with today's hours), or the next opening. */
function state(now: Date) {
  const { day, minutes } = localNow(now);
  const today = dayHours(day);
  if (today && minutes >= today.opens && minutes < today.closes) return { open: true as const, today, day, minutes };
  for (let ahead = 0; ahead < 8; ahead++) {
    const d = (day + ahead) % 7;
    const h = dayHours(d);
    if (!h || (ahead === 0 && minutes >= h.opens)) continue;
    const next: Next = { ahead, day: d, opens: h.opens };
    return { open: false as const, next, day, minutes };
  }
  return { open: false as const, next: null, day, minutes };
}

export type OpenStatus = { open: boolean; text: string };

/** The nav's chip: "Open now, pickup until 6:00 PM", "Opens tomorrow 9:00 AM". */
export function openStatus(now: Date = currentTime()): OpenStatus {
  const s = nav.status;
  const st = state(now);
  if (st.open) {
    const template = st.today.pickup ? s.openPickup : s.open;
    return { open: true, text: template.replace("{time}", clock(st.today.closes)) };
  }
  if (!st.next) return { open: false, text: "" };
  const name = st.next.ahead === 0 ? s.today : st.next.ahead === 1 ? s.tomorrow : (DAYS[st.next.day] ?? "");
  return { open: false, text: s.opens.replace("{day}", name).replace("{time}", clock(st.next.opens)) };
}

/** The closing block's pill: "Open now. Pick up by 6:00 PM", "Closed now. Opens Mon at 9:00 AM". */
export function visitStatus(now: Date = currentTime()): OpenStatus {
  const st = state(now);
  if (st.open) return { open: true, text: `Open now. Pick up by ${clock(st.today.closes)}` };
  if (!st.next) return { open: false, text: "" };
  if (st.next.ahead === 0) return { open: false, text: `Opens today at ${clock(st.next.opens)}` };
  const name = st.next.ahead === 1 ? "tomorrow" : SHORT_DAYS[st.next.day];
  return { open: false, text: `Closed now. Opens ${name} at ${clock(st.next.opens)}` };
}

/** The hours lines for the footer and the visit block: "Mon to Fri 9:00 AM to 6:00 PM". */
export const hoursLines = business.hours.map((h) => h.label);
