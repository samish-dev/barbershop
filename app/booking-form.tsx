"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { Service } from "@/lib/shop";

type Props = {
  services: Service[];
  currency: string;
  timeZone: string;
  days: { date: string; open: boolean }[];
};

export default function BookingForm({ services, currency, timeZone, days }: Props) {
  const router = useRouter();
  const [service, setService] = useState(services[0].id);
  const [date, setDate] = useState(days.find((d) => d.open)?.date ?? days[0].date);
  const [times, setTimes] = useState<string[] | null>(null); // null means "still loading"
  const [time, setTime] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [refresh, setRefresh] = useState(0);

  // Ask the server for the free times whenever the service or the day changes.
  useEffect(() => {
    let current = true;
    setTimes(null);
    setTime("");
    fetch(`/api/slots?date=${date}&service=${service}`)
      .then(async (response) => ({ ok: response.ok, body: await response.json() }))
      .then(({ ok, body }) => {
        if (!current) return;
        setTimes(ok ? body.times : []);
        if (!ok) setMessage(body.error);
      })
      .catch(() => {
        if (!current) return;
        setTimes([]);
        setMessage("We can't reach the shop right now. Check your internet and try again.");
      });
    return () => {
      current = false;
    };
  }, [service, date, refresh]);

  async function book(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!time) return setMessage("Please pick a time first.");
    const form = new FormData(event.currentTarget);
    setSending(true);
    setMessage("");
    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ service, startsAt: time, name: form.get("name"), phone: form.get("phone") }),
      });
      const body = await response.json();
      if (response.ok) return router.push(`/booking/${body.id}`);
      setMessage(body.error);
      if (response.status === 409) setRefresh((n) => n + 1); // someone was faster: show the new free times
    } catch {
      setMessage("We can't reach the shop right now. Check your internet and try again.");
    }
    setSending(false);
  }

  const clock = new Intl.DateTimeFormat("en-GB", { timeZone, hour: "2-digit", minute: "2-digit" });
  const dayPart = (day: string, part: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", ...part }).format(new Date(`${day}T00:00:00Z`));

  return (
    <form onSubmit={book}>
      <h1>Book your time</h1>

      <fieldset>
        <legend>What do you need?</legend>
        <div className="services">
          {services.map((s) => (
            <label key={s.id} className="choice service">
              <input type="radio" name="service" checked={service === s.id} onChange={() => { setService(s.id); setMessage(""); }} />
              <span className="service-name">{s.name}</span>
              <span className="service-info">{s.minutes} min</span>
              <span className="service-price">{currency}{s.price}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend>Which day?</legend>
        <div className="days">
          {days.map((d) => (
            <label key={d.date} className="choice day">
              <input type="radio" name="day" disabled={!d.open} checked={date === d.date} onChange={() => { setDate(d.date); setMessage(""); }} />
              <span>{dayPart(d.date, { weekday: "short" })}</span>
              <b>{dayPart(d.date, { day: "numeric" })}</b>
              <span>{d.open ? dayPart(d.date, { month: "short" }) : "Closed"}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend>What time?</legend>
        {times === null && <p className="quiet">Looking for free times...</p>}
        {times?.length === 0 && <p className="quiet">No free times on this day. Try another one.</p>}
        <div className="times">
          {times?.map((t) => (
            <label key={t} className="choice time">
              <input type="radio" name="time" checked={time === t} onChange={() => { setTime(t); setMessage(""); }} />
              <span>{clock.format(new Date(t))}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend>Who is coming?</legend>
        <label className="field">
          Name
          <input name="name" autoComplete="name" required minLength={2} maxLength={60} />
        </label>
        <label className="field">
          Phone
          <input name="phone" type="tel" autoComplete="tel" inputMode="tel" required />
        </label>
      </fieldset>

      {message && <p className="message" role="alert">{message}</p>}
      <button disabled={sending}>{sending ? "Booking..." : time ? `Book ${clock.format(new Date(time))}` : "Book"}</button>
    </form>
  );
}
