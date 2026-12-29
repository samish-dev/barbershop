// POST /api/bookings/<id>/cancel  ->  the customer (until 2 hours before) or the barber cancels

import { answer } from "@/lib/answer";
import { isBarber } from "@/services/barber";
import { cancelBooking } from "@/services/booking-service";

export function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return answer(async () => {
    const { id } = await params;
    await cancelBooking(id, isBarber(request));
    console.log("cancelled", id);
    return { ok: true };
  });
}
