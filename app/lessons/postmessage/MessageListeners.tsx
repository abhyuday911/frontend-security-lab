"use client";
/**
 * Two listeners receive the same messages from two frames:
 *   - a trusted frame from OUR site (/trusted-child.html)
 *   - an attacker frame from the pretend evil site (127.0.0.1/evil-child.html)
 *
 * BROKEN listener: acts on every message.
 * FIXED listener:  first checks event.origin, and only acts on messages from our own site.
 */
import { useEffect, useState } from "react";
import { SideBySide } from "@/app/components/Lesson";
import { useAttackerOrigin } from "@/app/components/AttackerLink";

type Entry = { from: string; text: string; accepted: boolean };

export function MessageListeners() {
  const attackerOrigin = useAttackerOrigin();
  const [brokenLog, setBrokenLog] = useState<Entry[]>([]);
  const [fixedLog, setFixedLog] = useState<Entry[]>([]);
  const [brokenName, setBrokenName] = useState("noob_trader");
  const [fixedName, setFixedName] = useState("noob_trader");

  useEffect(() => {
    function onMessage(event: MessageEvent) {
      if (event.data?.type !== "set-display-name") return;
      const text = String(event.data.name);

      // ❌ BROKEN: no origin check. Whoever sends the message gets their way.
      setBrokenName(text);
      setBrokenLog((log) => [{ from: event.origin, text, accepted: true }, ...log].slice(0, 5));

      // ✅ FIXED: only trust messages from our own origin (or an exact allowlist).
      const trusted = event.origin === window.location.origin;
      if (trusted) setFixedName(text);
      setFixedLog((log) => [{ from: event.origin, text, accepted: trusted }, ...log].slice(0, 5));
    }
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  return (
    <>
      <div className="side-by-side">
        <section className="panel">
          <h2>Trusted frame (our site)</h2>
          <iframe src="/trusted-child.html" title="trusted child" width="100%" height="90" />
        </section>
        <section className="panel">
          <h2>Attacker frame (127.0.0.1)</h2>
          {attackerOrigin ? <iframe src={`${attackerOrigin}/evil-child.html`} title="attacker child" width="100%" height="90" /> : null}
        </section>
      </div>

      <SideBySide
        broken={
          <>
            <pre>{`addEventListener("message", (e) => {\n  setName(e.data.name)   // no check\n})`}</pre>
            <p>
              Display name: <span className={brokenName.includes("HACKED") ? "hacked" : ""}>{brokenName}</span>
            </p>
            <MessageLog entries={brokenLog} />
          </>
        }
        fixed={
          <>
            <pre>{`addEventListener("message", (e) => {\n  if (e.origin !== location.origin) return\n  setName(e.data.name)\n})`}</pre>
            <p>
              Display name: <span className="safe">{fixedName}</span>
            </p>
            <MessageLog entries={fixedLog} />
          </>
        }
      />
    </>
  );
}

function MessageLog({ entries }: { entries: Entry[] }) {
  return (
    <ul className="log">
      {entries.length === 0 ? <li className="muted">Waiting for messages…</li> : null}
      {entries.map((e, i) => (
        <li key={i}>
          <span className={e.accepted ? "badge badge-red" : "badge badge-green"}>{e.accepted ? "ACCEPTED" : "IGNORED"}</span> &quot;{e.text}&quot;{" "}
          <span className="muted">from {e.from}</span>
        </li>
      ))}
    </ul>
  );
}
