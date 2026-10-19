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
