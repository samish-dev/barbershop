import { notFound } from "next/navigation";
import { shop } from "@/lib/shop";
import { showDay, showTime } from "@/lib/time";
import { canStillCancel, getBooking } from "@/services/booking-service";
import CancelButton from "./cancel-button";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false } }; // private link: keep it out of search engines

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const booking = await getBooking((await params).id);
  if (!booking) notFound();

  const service = shop.services.find((s) => s.id === booking.service);
  const cancelled = booking.status === "cancelled";

  return (
    <>
      <h1>{cancelled ? "This booking is cancelled" : "See you soon"}</h1>
      <div className={cancelled ? "ticket cancelled" : "ticket"}>
        <p className="ticket-time">{showTime(booking.starts_at)}</p>
        <p className="ticket-day">{showDay(booking.starts_at)}</p>
        <p>
          {service?.name ?? booking.service}, until {showTime(booking.ends_at)}
        </p>
        <p>For {booking.customer_name}</p>
      </div>
      {cancelled ? (
        <a className="button" href="/">Book another time</a>
      ) : canStillCancel(booking) ? (
        <>
          <p>Save this page. It is your booking, and you can cancel here until {shop.cancelHoursBefore} hours before.</p>
          <CancelButton id={booking.id} />
        </>
      ) : (
        <p>It is less than {shop.cancelHoursBefore} hours before your time. To cancel, please call the shop{shop.phone && ` on ${shop.phone}`}.</p>
      )}
    </>
  );
}
