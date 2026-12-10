"use client";
/** The form validates in the browser. "Bypass" skips the form, exactly like an attacker's script would. */
import { useState } from "react";
import { SideBySide } from "@/app/components/Lesson";

const VALID_ADDRESS = "B3tzQGrGyE4uLjYqJPPYVPx8fVjvGd7b4sn7QK5pbSqG";
type Result = { ok: boolean; message: string; errors?: Record<string, string[]> };

function TransferForm({ mode }: { mode: "unsafe" | "safe" }) {
  const [result, setResult] = useState<Result | null>(null);

  async function send(payload: object) {
    const res = await fetch(`/api/validate?mode=${mode}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) });
    setResult(await res.json());
  }

  return (
    <>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          void send({ amount: Number(data.get("amount")), to: String(data.get("to")) });
        }}
      >
        <label>Amount (browser says: 0.01 – 10,000)</label>
        <input name="amount" type="number" min={0.01} max={10000} step={0.01} required defaultValue={5} />
        <label>To (browser says: a Solana address)</label>
        <input name="to" type="text" pattern="[1-9A-HJ-NP-Za-km-z]{32,44}" required defaultValue={VALID_ADDRESS} />
        <div className="row">
          <button className="btn btn-primary">Send via the form</button>
          <button type="button" className="btn btn-red" onClick={() => send({ amount: -500, to: "<b>me</b>" })}>
            Bypass the browser: amount -500
          </button>
        </div>
      </form>
      {result ? (
        <div className="output">
          <span className={result.ok ? (mode === "unsafe" ? "hacked" : "safe") : "safe"}>{result.message}</span>
          {result.errors ? <pre>{JSON.stringify(result.errors, null, 2)}</pre> : null}
        </div>
      ) : null}
    </>
  );
}

export function ValidationDemo() {
  return (
    <SideBySide
      broken={
        <>
          <pre>{`balance -= body.amount   // trusts the browser`}</pre>
          <TransferForm mode="unsafe" />
        </>
      }
      fixed={
        <>
          <pre>{`Transfer = z.object({\n  amount: z.number().positive().max(10_000),\n  to: z.string().regex(base58),\n})\nTransfer.safeParse(body)`}</pre>
          <TransferForm mode="safe" />
        </>
      }
    />
  );
}
