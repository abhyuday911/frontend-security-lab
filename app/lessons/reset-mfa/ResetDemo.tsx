"use client";
/** Request a reset for a real and a fake email, read the "inbox", then use the link twice. */
import { useState } from "react";
import { SideBySide } from "@/app/components/Lesson";

type Result = { ok: boolean; message: string; inbox?: string };

function ResetFlow({ mode }: { mode: "unsafe" | "safe" }) {
  const [inbox, setInbox] = useState<string | null>(null);
  const [log, setLog] = useState<string[]>([]);
  const say = (line: string) => setLog((l) => [line, ...l].slice(0, 7));

  async function call(body: object): Promise<Result> {
    const res = await fetch(`/api/reset?mode=${mode}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    return res.json();
  }

  async function request(email: string) {
    const r = await call({ action: "request", email });
    say(`Request for ${email}: ${r.message}`);
    if (r.inbox) setInbox(r.inbox);
  }

  async function use(token: string) {
    say(`Use link …${token.slice(-6)}: ${(await call({ action: "use", token })).message}`);
  }

  // The attacker can't read the victim's inbox, but tokens are a counter:
  // the token sent to the victim is simply the last one the attacker saw + 1.
  async function attackerGuess(lastSeenToken: string) {
    await call({ action: "request", email: "noob@example.com" }); // the victim gets an email the attacker never sees
    const guess = String(Number(lastSeenToken) + 1);
    say(`😈 Attacker guesses ${guess}: ${(await call({ action: "use", token: guess })).message}`);
  }

  return (
    <>
      <div className="row">
        <button className="btn btn-primary" onClick={() => request("noob@example.com")}>
          Request for noob@example.com
        </button>
        <button className="btn" onClick={() => request("nobody@example.com")}>
          Request for nobody@example.com
        </button>
      </div>
      <div className="output">
        <p className="muted">📬 Fake inbox (the reset email):</p>
        {inbox ? <code>https://my-app.com/reset?token={inbox}</code> : <span className="muted">empty</span>}
      </div>
      <div className="row">
        <button className="btn" disabled={!inbox} onClick={() => inbox && use(inbox)}>
          Use the link
        </button>
        {mode === "unsafe" ? (
          <button className="btn btn-red" disabled={!inbox} onClick={() => inbox && attackerGuess(inbox)}>
            Attacker: trigger a reset for the victim, then guess its token
          </button>
        ) : null}
      </div>
      <ul className="log">
        {log.map((line, i) => (
          <li key={i}>{line}</li>
        ))}
      </ul>
    </>
  );
}

export function ResetDemo() {
  return (
    <SideBySide
      broken={
        <>
          <pre>{`token = ++counter        // guessable\n"No account found"       // leaks who's a user\n// never expires, reusable`}</pre>
          <ResetFlow mode="unsafe" />
        </>
      }
      fixed={
        <>
          <pre>{`token = randomBytes(32)  // store sha256(token)\n"If an account exists…"  // same for everyone\n// 15 min, single use, revoke sessions`}</pre>
          <ResetFlow mode="safe" />
        </>
      }
    />
  );
}
