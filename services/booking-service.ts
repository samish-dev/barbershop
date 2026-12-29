// Everything the app does with a booking: the business logic.
// It decides what is allowed, then asks the repository to read or save. There is no SQL in here.

import { shop } from "@/lib/shop";
import { addDays, shopDate, shopTime } from "@/lib/time";
import {
  findBookedBetween,
  findBooking,
  insertBooking,
  markCancelled,
  pingBookings,
  type Booking,
} from "@/repositories/booking-repository";
import { allowedTimes, freeTimes } from "./slots";

/** A problem the customer can understand. "status" is the HTTP code we answer with. */
export class Problem extends Error {
  constructor(message: string, public status = 400) {
    super(message);
  }
}

const TAKEN = "Someone just took this time. Please pick another one.";

export function findService(id: unknown) {
  const service = shop.services.find((s) => s.id === id);
  if (!service) throw new Problem("Please choose a service.");
  return service;
}

export async function listFreeTimes(date: string, serviceId: unknown, now = new Date()): Promise<Date[]> {
  const service = findService(serviceId);
  if (allowedTimes(date, service, now).length === 0) return [];
  return freeTimes(date, service, await bookedOn(date), now);
}

export async function createBooking(input: Record<string, unknown>, now = new Date()): Promise<Booking> {
  const service = findService(input.service);

  const name = String(input.name ?? "").trim();
  if (name.length < 2 || name.length > 60) throw new Problem("Please write your name.");

  const phone = String(input.phone ?? "").replace(/[\s()./-]/g, "");
  if (!/^\+?\d{7,15}$/.test(phone)) throw new Problem("Please write a phone number we can call.");

  // Never trust the browser: check the time against the barber's rules again.
  const start = new Date(String(input.startsAt ?? ""));
  const isAllowed =
    !Number.isNaN(start.getTime()) &&
    allowedTimes(shopDate(start), service, now).some((t) => t.getTime() === start.getTime());
  if (!isAllowed) throw new Problem("The shop can't take a booking at this time. Please pick another one.");

  const end = new Date(start.getTime() + service.minutes * 60_000);

  // We don't ask "is it free?" first. We try to save, and the database says no if it is taken.
  const booking = await insertBooking({ service: service.id, name, phone, start, end });
  if (!booking) throw new Problem(TAKEN, 409);
  return booking;
}

export async function getBooking(id: string): Promise<Booking | undefined> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return undefined;
  return findBooking(id);
}

export function canStillCancel(booking: Booking, now = new Date()): boolean {
  const lastMoment = new Date(booking.starts_at).getTime() - shop.cancelHoursBefore * 3_600_000;
  return booking.status === "booked" && now.getTime() <= lastMoment;
}

export async function cancelBooking(id: string, byBarber: boolean, now = new Date()): Promise<void> {
  const booking = await getBooking(id);
  if (!booking) throw new Problem("We can't find this booking.", 404);
  if (booking.status === "cancelled") return;
  if (!byBarber && !canStillCancel(booking, now)) {
    throw new Problem(`It is less than ${shop.cancelHoursBefore} hours before your time, so please call the shop${shop.phone ? ` on ${shop.phone}` : ""}.`, 409);
  }
  await markCancelled(id);
}

export async function bookedOn(date: string): Promise<Booking[]> {
  return findBookedBetween(shopTime(date, "00:00"), shopTime(addDays(date, 1), "00:00"));
}

/** Is the app alive, and can it reach its database? */
export async function checkHealth(): Promise<void> {
  await pingBookings();
}
