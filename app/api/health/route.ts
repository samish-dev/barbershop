// GET /api/health  ->  is the app alive, and can it reach its database?
// Point a free uptime monitor at this address and it will tell you before your customers do.

import { answer } from "@/lib/answer";
import { checkHealth } from "@/services/booking-service";

export const dynamic = "force-dynamic";

export function GET() {
  return answer(async () => {
    await checkHealth();
    return { ok: true };
  });
}
