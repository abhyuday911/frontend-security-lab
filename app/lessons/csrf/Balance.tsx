"use client";
/** The live balance and who moved money. Polls so you see the attacker's tab change it. */
import { useEffect, useState } from "react";

type State = { balance: number; transfers: { amount: number; to: string; via: string }[] };

export function Balance() {
  const [state, setState] = useState<State | null>(null);

  async function load() {
    const res = await fetch("/api/csrf/state", { cache: "no-store" });
    setState(await res.json());
  }

  async function reset() {
    await fetch("/api/csrf/state", { method: "POST" });
    await load();
  }

  useEffect(() => {
    void load();
    const timer = setInterval(load, 1500);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="output">
      <div className="row">
        <b>🏦 Balance: {state ? `$${state.balance}` : "…"}</b>
        <button className="btn" onClick={reset}>
          Reset to $1000
        </button>
      </div>
      <ul className="log">
        {state?.transfers.map((t, i) => (
          <li key={i}>
            ${t.amount} → {t.to} <span className={t.via.includes("ANOTHER") ? "hacked" : "muted"}>via {t.via}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
