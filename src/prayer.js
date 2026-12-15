import { CalculationMethod, Coordinates, PrayerTimes, Madhab } from "adhan";

export const TZ = "America/Toronto";
export const PRAYERS = ["fajr", "dhuhr", "asr", "maghrib", "isha"];

export const PRAYER_LABELS = {
  fajr: "Fajr",
  sunrise: "Sunrise",
  dhuhr: "Dhuhr",
  asr: "Asr",
  maghrib: "Maghrib",
  isha: "Isha",
};

export function torontoParts(date) {
  const fmt = new Intl.DateTimeFormat("en-CA", {
    timeZone: TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    weekday: "short",
    hourCycle: "h23",
  });
  const out = {};
  for (const part of fmt.formatToParts(date)) out[part.type] = part.value;
  return out;
}

export function dateForCivil(year, month, day) {
  return new Date(Number(year), Number(month) - 1, Number(day), 12, 0, 0);
}

export function addCivilDays(year, month, day, amount) {
  const next = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day) + amount));
  return {
    year: next.getUTCFullYear(),
    month: next.getUTCMonth() + 1,
    day: next.getUTCDate(),
  };
}

function paramsFor(settings) {
  const params = CalculationMethod.NorthAmerica();
  params.madhab = settings.asrMethod === "hanafi" ? Madhab.Hanafi : Madhab.Shafi;
  return params;
}

export function dayTimes(year, month, day, settings) {
  const coordinates = new Coordinates(Number(settings.latitude), Number(settings.longitude));
  const times = new PrayerTimes(coordinates, dateForCivil(year, month, day), paramsFor(settings));
  return {
    fajr: times.fajr,
    sunrise: times.sunrise,
    dhuhr: times.dhuhr,
    asr: times.asr,
    maghrib: times.maghrib,
    isha: times.isha,
  };
}

export function timesForInstant(now, settings) {
  const parts = torontoParts(now);
  return {
    parts,
    times: dayTimes(parts.year, parts.month, parts.day, settings),
  };
}

export function nextPrayer(now, settings) {
  const { parts, times } = timesForInstant(now, settings);
  for (const name of PRAYERS) {
    if (times[name].getTime() > now.getTime()) {
      return { name, at: times[name], when: "today", times, parts };
    }
  }
  const next = addCivilDays(parts.year, parts.month, parts.day, 1);
  const tomorrow = dayTimes(next.year, next.month, next.day, settings);
  return { name: "fajr", at: tomorrow.fajr, when: "tomorrow", times, parts };
}

export function formatTime(date) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: TZ,
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(date);
}

export function formatGregorian(date) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: TZ,
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export function formatHijri(date, offsetDays = 0) {
  const shifted = new Date(date.getTime() + Number(offsetDays || 0) * 86400000);
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: TZ,
    calendar: "islamic",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(shifted);
}

export function countdown(target, now) {
  const total = Math.max(0, Math.floor((target.getTime() - now.getTime()) / 1000));
  const hours = String(Math.floor(total / 3600)).padStart(2, "0");
  const minutes = String(Math.floor((total % 3600) / 60)).padStart(2, "0");
  const seconds = String(total % 60).padStart(2, "0");
  return `${hours}:${minutes}:${seconds}`;
}

export function iqamahAt(adhanDate, minutes) {
  return new Date(adhanDate.getTime() + Number(minutes || 0) * 60000);
}

export function monthTable(year, month, settings) {
  const days = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const rows = [];
  for (let day = 1; day <= days; day += 1) {
    rows.push({ day, times: dayTimes(year, month, day, settings) });
  }
  return rows;
}

export function weekdayName(year, month, day) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: TZ,
    weekday: "short",
  }).format(dateForCivil(year, month, day));
}
