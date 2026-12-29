import { shop } from "@/lib/shop";
import { addDays, shopDate } from "@/lib/time";
import { allowedTimes } from "@/services/slots";
import BookingForm from "./booking-form";

export const dynamic = "force-dynamic"; // "today" must be today, not the day we deployed

export default function Page() {
  const now = new Date();
  const days = Array.from({ length: shop.daysAhead + 1 }, (_, i) => addDays(shopDate(now), i)).map((date) => ({
    date,
    open: shop.services.some((service) => allowedTimes(date, service, now).length > 0),
  }));

  return <BookingForm services={shop.services} currency={shop.currency} timeZone={shop.timeZone} days={days} />;
}
