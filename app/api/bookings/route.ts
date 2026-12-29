// POST /api/bookings                  ->  a customer books a time
// GET  /api/bookings?date=2026-12-29  ->  the barber's list for that day (needs the password)

import { answer, readJson } from "@/lib/answer";
import { isRealDate } from "@/lib/time";
import { isBarber } from "@/services/barber";
import { bookedOn, createBooking, Problem } from "@/services/booking-service";

export function POST(request: Request) {
  return answer(async () => {
    const booking = await createBooking(await readJson(request));
    console.log("booked", booking.id, booking.service, new Date(booking.starts_at).toISOString());
    return { id: booking.id };
  });
}

export function GET(request: Request) {
  return answer(async () => {
    if (!isBarber(request)) throw new Problem("Wrong password.", 401);
    const date = new URL(request.url).searchParams.get("date") ?? "";
    if (!isRealDate(date)) throw new Problem("Please choose a day.");
    return { bookings: await bookedOn(date) };
  });
}
