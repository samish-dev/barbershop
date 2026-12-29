"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function CancelButton({ id }: { id: string }) {
  const router = useRouter();
  const [step, setStep] = useState<"start" | "sure" | "sending">("start");
  const [message, setMessage] = useState("");

  async function cancel() {
    setStep("sending");
    try {
      const response = await fetch(`/api/bookings/${id}/cancel`, { method: "POST" });
      if (response.ok) return router.refresh();
      setMessage((await response.json()).error);
    } catch {
      setMessage("We can't reach the shop right now. Please try again.");
    }
    setStep("start");
  }

  return (
    <>
      {message && <p className="message" role="alert">{message}</p>}
      {step === "start" ? (
        <button className="plain" onClick={() => setStep("sure")}>Cancel this booking</button>
      ) : (
        <button className="danger" onClick={cancel} disabled={step === "sending"}>
          {step === "sending" ? "Cancelling..." : "Yes, cancel it"}
        </button>
      )}
    </>
  );
}
