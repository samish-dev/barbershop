// One place that turns results and problems into answers for the browser.

import { Problem } from "@/services/booking-service";
import { DatabaseProblem } from "@/repositories/db";

export async function answer(work: () => Promise<unknown>): Promise<Response> {
  try {
    return Response.json(await work(), { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (error instanceof Problem) return Response.json({ error: error.message }, { status: error.status });
    if (error instanceof DatabaseProblem) {
      console.error(error.message);
      return Response.json({ error: error.message }, { status: 503 });
    }
    console.error("unexpected error:", error); // you will see this in your logs
    return Response.json({ error: "Something went wrong on our side. Please try again." }, { status: 500 });
  }
}

export async function readJson(request: Request): Promise<Record<string, unknown>> {
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") throw new Problem("We couldn't read that request.");
  return body as Record<string, unknown>;
}
