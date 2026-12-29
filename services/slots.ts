// Which times can we offer? Only the barber's rules decide here, no database.

import { shop, type Service } from "@/lib/shop";
import { addDays, isRealDate, shopDate, shopTime, weekday } from "@/lib/time";

const minute = 60_000;

export type Busy = { starts_at: Date | string; ends_at: Date | string };

export function overlaps(start: Date, end: Date, busy: Busy): boolean {
  return start < new Date(busy.ends_at) && end > new Date(busy.starts_at);
}

/** Every start time the rules allow on this day, before looking at other bookings. */
export function allowedTimes(date: string, service: Service, now: Date): Date[] {
  if (!isRealDate(date)) return [];
  const today = shopDate(now);
  if (date < today || date > addDays(today, shop.daysAhead)) return [];

  const hours = shop.week[weekday(date)];
  if (!hours) return []; // closed that day

  const close = shopTime(date, hours.close);
  const breaks = shop.breaks.map((b) => ({ starts_at: shopTime(date, b.start), ends_at: shopTime(date, b.end) }));

  const times: Date[] = [];
  let start = shopTime(date, hours.open);
  while (true) {
    const end = new Date(start.getTime() + service.minutes * minute);
    if (end > close) break; // must finish before closing time
    if (start > now && !breaks.some((b) => overlaps(start, end, b))) times.push(start);
    start = new Date(start.getTime() + shop.offerEveryMinutes * minute);
  }
  return times;
}

/** The allowed times that nobody has booked yet. */
export function freeTimes(date: string, service: Service, booked: Busy[], now: Date): Date[] {
  return allowedTimes(date, service, now).filter((start) => {
    const end = new Date(start.getTime() + service.minutes * minute);
    return !booked.some((b) => overlaps(start, end, b));
  });
}
