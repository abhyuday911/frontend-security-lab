"use client";
/** A pretend dangerous button. The attacker wants you to click it without knowing. */
import { useEffect, useState } from "react";

export function DeleteButton() {
  const [clicks, setClicks] = useState<number | null>(null);

  useEffect(() => {
    const load = () => fetch("/api/clickjack").then((r) => r.json()).then((d) => setClicks(d.deleteClicks));
    load();
    const timer = setInterval(load, 1500);
    return () => clearInterval(timer);
  }, []);

  async function deleteAccount() {
    const res = await fetch("/api/clickjack", { method: "POST" });
    setClicks((await res.json()).deleteClicks);
  }

  return (
    <div className="output">
      <button className="big-red-button" onClick={deleteAccount}>
        🗑️ Delete my account
      </button>
      <p className="muted">Times clicked (from any page, including inside the attacker&apos;s frame): {clicks ?? "…"}</p>
    </div>
  );
}
