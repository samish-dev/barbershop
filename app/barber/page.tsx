import { shop } from "@/lib/shop";
import { shopDate } from "@/lib/time";
import BarberList from "./barber-list";

export const dynamic = "force-dynamic";
export const metadata = { title: "Barber's list", robots: { index: false } };

export default function Page() {
  return <BarberList today={shopDate(new Date())} timeZone={shop.timeZone} services={shop.services} />;
}
