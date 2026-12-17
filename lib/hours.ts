import { business, nav } from "@/content/site";

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] as const;

type Hours = (typeof business.hours)[number];

/** "18:00" to minutes after midnight. */
const toMinutes = (t: string) => {
  const [h = 0, m = 0] = t.split(":").map(Number);
  return h * 60 + m;
};
/** Minutes after midnight to "6:00 PM". */
const clock = (min: number) => {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
};

/** The weekday index and minutes after midnight, now, in the school's time zone. */
function localNow(now: Date) {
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

const hoursOn = (day: number): Hours | undefined =>
  business.hours.find((h) => (h.days as readonly string[]).includes(DAYS[day] ?? ""));

export type OpenStatus = { open: boolean; text: string };

/** Whether the school is open right now, and the chip's line: "Open now, pickup until 6:00 PM". */
export function openStatus(now = new Date()): OpenStatus {
  const { day, minutes } = localNow(now);
  const s = nav.status;
  const today = hoursOn(day);
  if (today && minutes >= toMinutes(today.opens) && minutes < toMinutes(today.closes)) {
    const template = "pickup" in today && today.pickup ? s.openPickup : s.open;
    return { open: true, text: template.replace("{time}", clock(toMinutes(today.closes))) };
  }
  // The next opening: later today, or the next day with hours.
  for (let ahead = 0; ahead < 8; ahead++) {
    const d = (day + ahead) % 7;
    const h = hoursOn(d);
    if (!h || (ahead === 0 && minutes >= toMinutes(h.opens))) continue;
    const name = ahead === 0 ? s.today : ahead === 1 ? s.tomorrow : (DAYS[d] ?? "");
    return { open: false, text: s.opens.replace("{day}", name).replace("{time}", clock(toMinutes(h.opens))) };
  }
  return { open: false, text: "" };
}
