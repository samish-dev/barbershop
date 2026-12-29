// Is this really the barber? The password lives in the BARBER_PASSWORD setting, never in the code.

import { createHash, timingSafeEqual } from "node:crypto";
import { Problem } from "./booking-service";

export function isBarber(request: Request): boolean {
  const given = request.headers.get("x-barber-password");
  if (!given) return false;

  // On your own machine the password is "barber" until you set one.
  const real = process.env.BARBER_PASSWORD || (process.env.NODE_ENV === "development" ? "barber" : "");
  if (!real) throw new Problem("Set BARBER_PASSWORD in your project settings first, then redeploy.", 503);

  const hash = (text: string) => createHash("sha256").update(text).digest();
  return timingSafeEqual(hash(given), hash(real));
}
