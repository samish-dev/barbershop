// Two customers press "Book" for the same time, in the same second. We try it 20 times.
//
//   npm run two-customers                               (the app on your machine)
//   npm run two-customers https://your-app.vercel.app   (your own live link)
//
// The test cancels its own bookings when it finishes. If it finds a double booking,
// it stops and leaves that one in place, so you can see it on the barber's page.

const app = (process.argv[2] ?? "http://localhost:3000").replace(/\/$/, "");
const service = "cut";
const rounds = 20;

async function nextFreeTime(): Promise<string> {
  for (let day = 1; day <= 14; day++) {
    const date = new Date(Date.now() + day * 86_400_000).toISOString().slice(0, 10);
    const response = await fetch(`${app}/api/slots?date=${date}&service=${service}`);
    const body = await response.json();
    if (!response.ok) throw new Error(body.error);
    if (body.times.length > 0) return body.times[0];
  }
  throw new Error("No free time in the next 14 days.");
}

/** Returns the booking's id, or null if the app said no. */
async function press(name: string, phone: string, startsAt: string): Promise<string | null> {
  const response = await fetch(`${app}/api/bookings`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ service, startsAt, name, phone }),
  });
  const body = await response.json();
  if (response.status >= 500) throw new Error(body.error);
  return response.ok ? body.id : null;
}

async function main() {
  const done: string[] = [];
  let doubleBooked = "";

  console.log(`\nTwo customers, one chair, the same second. Testing ${app}\n`);
  for (let round = 1; round <= rounds && !doubleBooked; round++) {
    const startsAt = await nextFreeTime();
    const ids = await Promise.all([
      press("Test customer 1", "0000001", startsAt),
      press("Test customer 2", "0000002", startsAt),
    ]);
    const booked = ids.filter((id) => id !== null);
    if (booked.length === 2) doubleBooked = startsAt;
    else done.push(...booked);
    console.log(`  Try ${String(round).padStart(2)}: ${booked.length === 2 ? "BOTH customers got the same time" : "one booked, one was told to pick another time"}`);
  }

  for (const id of done) await fetch(`${app}/api/bookings/${id}/cancel`, { method: "POST" });

  if (doubleBooked) {
    console.log(`\nFound it: two customers, one chair.\nOpen ${app}/barber and look at ${doubleBooked.slice(0, 10)}.\n`);
    process.exitCode = 1;
  } else {
    console.log(`\nOne chair, one customer, ${rounds} times out of ${rounds}.\n`);
    if (app.includes("localhost") && !process.env.DATABASE_URL) {
      console.log("Careful: the practice database on your machine answers one request at a time,\nso it can hide this bug. Run the test on your live link to be sure.\n");
    }
  }
}

main().catch((error) => {
  console.error(`\nThe test couldn't run: ${error.message}\nIs the app running at ${app}?\n`);
  process.exitCode = 1;
});
