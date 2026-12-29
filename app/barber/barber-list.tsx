"use client";

import { useState } from "react";
import type { Service } from "@/lib/shop";

type Row = { id: string; service: string; customer_name: string; phone: string; starts_at: string; ends_at: string };

export default function BarberList({ today, timeZone, services }: { today: string; timeZone: string; services: Service[] }) {
  const [password, setPassword] = useState("");
  const [date, setDate] = useState(today);
  const [rows, setRows] = useState<Row[] | null>(null);
  const [sure, setSure] = useState(""); // the booking we are about to cancel
  const [message, setMessage] = useState("");

  async function load(day: string) {
    setMessage("");
    try {
      const response = await fetch(`/api/bookings?date=${day}`, { headers: { "x-barber-password": password } });
      const body = await response.json();
      setRows(response.ok ? body.bookings : null);
      if (!response.ok) setMessage(body.error);
    } catch {
      setMessage("Can't reach the server. Please try again.");
    }
  }

  async function cancel(row: Row) {
    if (sure !== row.id) return setSure(row.id); // first tap asks, second tap cancels
    setSure("");
    const response = await fetch(`/api/bookings/${row.id}/cancel`, { method: "POST", headers: { "x-barber-password": password } });
    if (!response.ok) setMessage((await response.json()).error);
    else await load(date);
  }

  const clock = new Intl.DateTimeFormat("en-GB", { timeZone, hour: "2-digit", minute: "2-digit" });

  return (
    <>
      <h1>Barber&apos;s list</h1>
      <form onSubmit={(event) => { event.preventDefault(); load(date); }}>
        {rows === null && (
          <label className="field">
            Password
            <input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
          </label>
        )}
        <label className="field">
          Day
          <input type="date" required value={date} onChange={(e) => { setDate(e.target.value); if (rows && e.target.value) load(e.target.value); }} />
        </label>
        {rows === null && <button>Show my day</button>}
      </form>

      {message && <p className="message" role="alert">{message}</p>}
      {rows?.length === 0 && <p className="quiet">Nobody booked on this day yet.</p>}
      <ul className="list">
        {rows?.map((row) => (
          <li key={row.id}>
            <b>{clock.format(new Date(row.starts_at))} to {clock.format(new Date(row.ends_at))}</b>
            <span>{row.customer_name}, {services.find((s) => s.id === row.service)?.name ?? row.service}</span>
            <a href={`tel:${row.phone}`}>{row.phone}</a>
            <button className={sure === row.id ? "danger small" : "plain small"} onClick={() => cancel(row)}>{sure === row.id ? "Sure?" : "Cancel"}</button>
          </li>
        ))}
      </ul>
    </>
  );
}
