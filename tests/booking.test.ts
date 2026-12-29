// Run with: npm test
// These tests are the barber's rules, written so the computer can check them.

process.env.PRACTICE_DB = "memory://"; // a fresh, empty database just for the tests
delete process.env.DATABASE_URL;

import assert from "node:assert/strict";
import { test } from "node:test";
import { shopTime, showTime } from "../lib/time";
import { bookedOn, cancelBooking, createBooking, listFreeTimes } from "../services/booking-service";

const now = shopTime("2026-12-27", "09:00"); // a Sunday morning
const tuesday = "2026-12-29";
const customer = { name: "Test", phone: "01 234 567" };
const at = (time: string, date = tuesday) => shopTime(date, time).toISOString();
const clock = (times: Date[]) => times.map(showTime);

test("a full cut never runs into the lunch break or past closing time", async () => {
  const times = clock(await listFreeTimes(tuesday, "cut", now));
  assert.equal(times[0], "10:00");
  assert.ok(times.includes("12:15"));
  assert.ok(!times.includes("12:30")); // would end at 13:15
  assert.ok(!times.includes("13:00"));
  assert.ok(times.includes("14:00"));
  assert.equal(times.at(-1), "18:15");
});

test("a beard trim is shorter, so it has more times", async () => {
  const times = clock(await listFreeTimes(tuesday, "beard", now));
  assert.ok(times.includes("12:45"));
  assert.equal(times.at(-1), "18:45");
});

test("closed on Monday, and no booking in the past or too far ahead", async () => {
  assert.deepEqual(await listFreeTimes("2026-12-28", "cut", now), []);
  assert.deepEqual(await listFreeTimes("2026-12-26", "cut", now), []);
  assert.deepEqual(await listFreeTimes("2027-01-12", "cut", now), []);
  assert.deepEqual(await listFreeTimes("not a date", "cut", now), []);
});

test("the server checks the rules again, even if the browser is lying", async () => {
  await assert.rejects(createBooking({ ...customer, service: "cut", startsAt: at("13:00") }, now), /can't take/);
  await assert.rejects(createBooking({ ...customer, service: "cut", startsAt: at("10:07") }, now), /can't take/);
  await assert.rejects(createBooking({ ...customer, service: "tattoo", startsAt: at("10:00") }, now), /choose a service/);
  await assert.rejects(createBooking({ ...customer, phone: "hello", service: "cut", startsAt: at("10:00") }, now), /phone/);
});

test("twenty customers, one second, one chair: only one gets it", async () => {
  const tries = Array.from({ length: 20 }, () => createBooking({ ...customer, service: "cut", startsAt: at("17:00") }, now));
  const results = await Promise.allSettled(tries);
  assert.equal(results.filter((r) => r.status === "fulfilled").length, 1);
});

test("different lengths can't overlap, but one can start when the other ends", async () => {
  await assert.rejects(createBooking({ ...customer, service: "beard", startsAt: at("17:15") }, now), /just took/);
  await assert.rejects(createBooking({ ...customer, service: "cut-beard", startsAt: at("16:30") }, now), /just took/);
  await createBooking({ ...customer, service: "beard", startsAt: at("17:45") }, now);
});

test("cancel until 2 hours before, and the time becomes free again", async () => {
  const booking = (await bookedOn(tuesday)).find((b) => b.service === "cut")!;
  await assert.rejects(cancelBooking(booking.id, false, shopTime(tuesday, "15:01")), /call the shop/);
  await cancelBooking(booking.id, false, shopTime(tuesday, "15:00"));
  assert.ok(clock(await listFreeTimes(tuesday, "cut", now)).includes("17:00"));
});

test("the barber can cancel at any time", async () => {
  const booking = await createBooking({ ...customer, service: "cut", startsAt: at("17:00") }, now);
  await cancelBooking(booking.id, true, shopTime(tuesday, "16:59"));
  assert.ok(!(await bookedOn(tuesday)).some((b) => b.id === booking.id));
});

test("Beirut summer time is one hour ahead of winter time", () => {
  assert.equal(shopTime("2026-12-29", "17:00").toISOString(), "2026-12-29T15:00:00.000Z");
  assert.equal(shopTime("2026-07-29", "17:00").toISOString(), "2026-07-29T14:00:00.000Z");
});
