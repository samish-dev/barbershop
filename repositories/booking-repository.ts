// The only file that reads and writes bookings in the database.
// It knows SQL. It doesn't know the barber's rules: those live in services/booking-service.ts.

import { db } from "./db";

export type Booking = {
  id: string;
  service: string;
  customer_name: string;
  phone: string;
  starts_at: Date;
  ends_at: Date;
  status: "booked" | "cancelled";
};

export type NewBooking = { service: string; name: string; phone: string; start: Date; end: Date };

/** Saves a booking. Returns null if the database refuses it because the chair is taken. */
export async function insertBooking(booking: NewBooking): Promise<Booking | null> {
  const database = await db();
  try {
    const rows = await database.query<Booking>(
      `INSERT INTO bookings (service, customer_name, phone, starts_at, ends_at)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [booking.service, booking.name, booking.phone, booking.start.toISOString(), booking.end.toISOString()],
    );
    return rows[0];
  } catch (error) {
    if ((error as { code?: string }).code === "23P01") return null; // the "one chair" rule in schema.ts
    throw error;
  }
}

export async function findBooking(id: string): Promise<Booking | undefined> {
  const rows = await (await db()).query<Booking>("SELECT * FROM bookings WHERE id = $1", [id]);
  return rows[0];
}

/** Bookings that start from "from" up to, but not including, "to". Cancelled ones are left out. */
export async function findBookedBetween(from: Date, to: Date): Promise<Booking[]> {
  return (await db()).query<Booking>(
    `SELECT * FROM bookings
     WHERE status = 'booked' AND starts_at >= $1 AND starts_at < $2
     ORDER BY starts_at, created_at`,
    [from.toISOString(), to.toISOString()],
  );
}

export async function markCancelled(id: string): Promise<void> {
  await (await db()).query("UPDATE bookings SET status = 'cancelled' WHERE id = $1", [id]);
}

/** Throws an error if the database can't be reached. */
export async function pingBookings(): Promise<void> {
  await (await db()).query("SELECT count(*) FROM bookings");
}
