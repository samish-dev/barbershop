// GET /api/slots?date=2026-12-29&service=cut  ->  the free times that day

import { answer } from "@/lib/answer";
import { listFreeTimes } from "@/services/booking-service";

export function GET(request: Request) {
  const query = new URL(request.url).searchParams;
  return answer(async () => ({ times: await listFreeTimes(query.get("date") ?? "", query.get("service")) }));
}
