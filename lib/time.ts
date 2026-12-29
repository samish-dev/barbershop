// The server may be in another country, so we never trust its clock's time zone.
// We save every time in UTC and show it in the shop's own time zone.

import { shop } from "./shop";

function offsetMs(at: Date): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: shop.timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
  }).formatToParts(at);
  const get = (type: string) => Number(parts.find((p) => p.type === type)!.value);
  const local = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"), get("second"));
  return local - Math.floor(at.getTime() / 1000) * 1000;
}

/** "2026-12-29" and "17:00" on the shop's clock, as one exact moment. */
export function shopTime(date: string, time: string): Date {
  const guess = new Date(`${date}T${time}:00Z`).getTime();
  const first = guess - offsetMs(new Date(guess));
  return new Date(guess - offsetMs(new Date(first)));
}

/** The date on the shop's calendar, like "2026-12-29". */
export function shopDate(at: Date): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: shop.timeZone }).format(at);
}

export function addDays(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** 0 is Sunday, 6 is Saturday. */
export function weekday(date: string): number {
  return new Date(`${date}T00:00:00Z`).getUTCDay();
}

export function isRealDate(date: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(date) && !Number.isNaN(Date.parse(date)) && addDays(date, 0) === date;
}

export function showTime(at: Date | string): string {
  return new Intl.DateTimeFormat("en-GB", { timeZone: shop.timeZone, hour: "2-digit", minute: "2-digit" }).format(new Date(at));
}

export function showDay(at: Date | string): string {
  return new Intl.DateTimeFormat("en-GB", { timeZone: shop.timeZone, weekday: "long", day: "numeric", month: "long" }).format(new Date(at));
}
