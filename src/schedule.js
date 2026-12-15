import { TZ, torontoParts } from "./prayer.js";

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export function torontoDate(date = new Date()) {
  const parts = torontoParts(date);
  return {
    year: Number(parts.year),
    month: Number(parts.month),
    day: Number(parts.day),
    weekday: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(parts.weekday),
  };
}

function civilToUtc(year, month, day, time = "12:00") {
  const [hour, minute] = time.split(":").map(Number);
  const guess = new Date(Date.UTC(year, month - 1, day, hour, minute, 0));
  const asToronto = new Intl.DateTimeFormat("en-US", {
    timeZone: TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(guess);
  const got = Object.fromEntries(asToronto.map((part) => [part.type, part.value]));
  const wanted = Date.UTC(year, month - 1, day, hour, minute);
  const seen = Date.UTC(Number(got.year), Number(got.month) - 1, Number(got.day), Number(got.hour), Number(got.minute));
  return new Date(guess.getTime() + (wanted - seen));
}

export function nextWeekly(weekday, time, from = new Date()) {
  const today = torontoDate(from);
  for (let add = 0; add < 8; add += 1) {
    const date = new Date(Date.UTC(today.year, today.month - 1, today.day + add));
    const year = date.getUTCFullYear();
    const month = date.getUTCMonth() + 1;
    const day = date.getUTCDate();
    const probe = civilToUtc(year, month, day, "12:00");
    const week = torontoDate(probe).weekday;
    if (week !== weekday) continue;
    const when = civilToUtc(year, month, day, time);
    if (when.getTime() > from.getTime()) return when;
  }
  return civilToUtc(today.year, today.month, today.day + 7, time);
}

export function nthWeekdayOfMonth(year, month, weekday, nth, time) {
  let seen = 0;
  for (let day = 1; day <= 31; day += 1) {
    const probe = new Date(Date.UTC(year, month - 1, day));
    if (probe.getUTCMonth() !== month - 1) break;
    const week = torontoDate(civilToUtc(year, month, day, "12:00")).weekday;
    if (week !== weekday) continue;
    seen += 1;
    if (seen === nth) return civilToUtc(year, month, day, time);
  }
  return null;
}

export function nextMonthlyNth(weekday, nth, time, from = new Date()) {
  const today = torontoDate(from);
  for (let add = 0; add < 3; add += 1) {
    const base = new Date(Date.UTC(today.year, today.month - 1 + add, 1));
    const when = nthWeekdayOfMonth(base.getUTCFullYear(), base.getUTCMonth() + 1, weekday, nth, time);
    if (when && when.getTime() > from.getTime()) return when;
  }
  return null;
}

export function eventWhen(event, from = new Date()) {
  if (event.kind === "dated") return civilToUtc(...event.date.split("-").map(Number), event.time || "12:00");
  if (event.kind === "weekly") return nextWeekly(event.weekday, event.time, from);
  if (event.kind === "monthly") return nextMonthlyNth(event.weekday, event.nth, event.time, from);
  if (event.kind === "range") {
    const end = civilToUtc(...event.end.split("-").map(Number), event.endTime || "23:59");
    if (from.getTime() > end.getTime()) return civilToUtc(...event.start.split("-").map(Number), event.time || "12:00");
    const next = nextWeekly(event.weekday, event.time, from);
    return next.getTime() <= end.getTime() ? next : civilToUtc(...event.start.split("-").map(Number), event.time || "12:00");
  }
  return from;
}

export function eventStatus(event, from = new Date()) {
  if (event.kind === "dated") {
    const when = eventWhen(event, from);
    return when.getTime() < from.getTime() - 12 * 3600000 ? "past" : "upcoming";
  }
  if (event.kind === "range") {
    const end = civilToUtc(...event.end.split("-").map(Number), "23:59");
    return from.getTime() > end.getTime() ? "past" : "upcoming";
  }
  return "upcoming";
}

export function formatEventWhen(event, from = new Date()) {
  const when = eventWhen(event, from);
  const date = new Intl.DateTimeFormat("en-CA", {
    timeZone: TZ,
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(when);
  const clock = new Intl.DateTimeFormat("en-CA", {
    timeZone: TZ,
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(when);
  if (event.kind === "weekly") return `Every ${WEEKDAYS[event.weekday]} · next ${date} · ${clock}`;
  if (event.kind === "monthly") return `Every ${ordinal(event.nth)} ${WEEKDAYS[event.weekday]} · next ${date} · ${clock}`;
  if (event.kind === "range") return `${event.start} to ${event.end} · next session ${date} · ${clock}`;
  return `${date} · ${clock}`;
}

export function badgeParts(event, from = new Date()) {
  const when = eventWhen(event, from);
  const month = new Intl.DateTimeFormat("en-CA", { timeZone: TZ, month: "short" }).format(when).toUpperCase();
  const day = new Intl.DateTimeFormat("en-CA", { timeZone: TZ, day: "numeric" }).format(when);
  return { month, day, when };
}

function ordinal(n) {
  if (n === 1) return "1st";
  if (n === 2) return "2nd";
  if (n === 3) return "3rd";
  return `${n}th`;
}

export function toIcs(event, from = new Date()) {
  const start = eventWhen(event, from);
  const end = new Date(start.getTime() + 60 * 60000);
  const stamp = icsDate(new Date());
  const body = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Madina Institute Demo//EN",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:${event.slug}@madina-demo.local`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${icsDate(start)}`,
    `DTEND:${icsDate(end)}`,
    `SUMMARY:${icsText(event.title)}`,
    `LOCATION:${icsText("520 Speers Rd, Oakville, ON L6K 2G3")}`,
    `DESCRIPTION:${icsText(event.summary || "")}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
  return body;
}

function icsDate(date) {
  return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}

function icsText(value) {
  return String(value).replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
}
