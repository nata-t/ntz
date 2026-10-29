const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Wall-clock parts in Addis Ababa, regardless of the visitor's zone. */
export function addisNow(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Addis_Ababa",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
    hourCycle: "h23",
  }).formatToParts(date);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value ?? 0);
  return { y: get("year"), m: get("month"), d: get("day"), h: get("hour"), min: get("minute") };
}

export function stampDate(date = new Date()): string {
  const t = addisNow(date);
  return `${String(t.d).padStart(2, "0")} ${MONTHS[t.m - 1]} ${t.y}`.toUpperCase();
}

export function clock(date = new Date()): string {
  const t = addisNow(date);
  return `${String(t.h).padStart(2, "0")}:${String(t.min).padStart(2, "0")}`;
}

// Addis Ababa is GMT+3 all year (no daylight saving), so shifting a timestamp
// by the offset and reading it with UTC getters gives the local wall clock.
const ADDIS_OFFSET = 3 * 60 * 60 * 1000;

function addMonths(t: number, n: number): number {
  const d = new Date(t);
  const day = d.getUTCDate();
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() + n);
  const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
  d.setUTCDate(Math.min(day, last));
  return d.getTime();
}

/** Years, months, days, hours, minutes, seconds left until midnight of `day`
 * (YYYY-MM-DD) in Addis Ababa; all zeros once it has passed. */
export function timeUntil(day: string, date = new Date()): number[] {
  const [y = 0, m = 1, d = 1] = day.split("-").map(Number);
  const end = Date.UTC(y, m - 1, d);
  const start = date.getTime() + ADDIS_OFFSET;
  if (start >= end) return [0, 0, 0, 0, 0, 0];

  const s = new Date(start);
  let months = (y - s.getUTCFullYear()) * 12 + (m - 1 - s.getUTCMonth());
  if (addMonths(start, months) > end) months -= 1;
  const rest = Math.floor((end - addMonths(start, months)) / 1000);

  return [
    Math.floor(months / 12),
    months % 12,
    Math.floor(rest / 86400),
    Math.floor(rest / 3600) % 24,
    Math.floor(rest / 60) % 60,
    rest % 60,
  ];
}
