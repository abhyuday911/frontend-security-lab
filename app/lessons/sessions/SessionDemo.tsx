"use client";
/** Log in, log out (two ways), then let the "attacker" replay the session id it copied at login. */
import { useEffect, useState } from "react";
import { SideBySide } from "@/app/components/Lesson";

type Me = { loggedIn: boolean; email: string | null; sessionFingerprint: string | null; activeSessions: number };

export function SessionDemo() {
  const [me, setMe] = useState<Me | null>(null);
  const [log, setLog] = useState<string[]>([]);
  const say = (line: string) => setLog((prev) => [line, ...prev].slice(0, 8));

  async function refresh() {
    setMe(await (await fetch("/api/auth/me", { cache: "no-store" })).json());
  }

  async function logIn() {
    await fetch("/api/auth/login-safe", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: "noob@example.com", password: "correct-horse-battery-staple" }),
    });
    await refresh();
    say("Logged in. (Pretend malware just copied your session id.)");
  }

  async function logOut(kind: "unsafe" | "safe") {
    const { message } = await (await fetch(`/api/auth/logout-${kind}`, { method: "POST" })).json();
    say(`${kind === "unsafe" ? "Broken" : "Fixed"} logout: ${message}`);
    await refresh();
  }

  async function replay() {
    const { message } = await (await fetch("/api/auth/replay", { method: "POST" })).json();
    say(message);
  }

  useEffect(() => {
    void refresh();
  }, []);

  return (
    <>
      <div className="output">
        <div className="row">
          <b>{me?.loggedIn ? `Logged in as ${me.email}` : "Logged out"}</b>
          <span className="muted">
            session {me?.sessionFingerprint ?? "—"} · sessions on server: {me?.activeSessions ?? "…"}
          </span>
        </div>
        <div className="row">
          <button className="btn btn-primary" onClick={logIn}>
            1. Log in
          </button>
          <button className="btn btn-red" onClick={replay}>
            Attacker: replay the copied session
          </button>
        </div>
      </div>

      <SideBySide
        broken={
          <>
            <pre>{`cookies().delete("lab_auth")  // that's all`}</pre>
            <button className="btn" onClick={() => logOut("unsafe")}>
              2. Log out (broken)
            </button>
            <p className="muted">Then replay: the attacker is still in.</p>
          </>
        }
        fixed={
          <>
            <pre>{`sessions.delete(id)           // server forgets it\ncookies().delete("lab_auth")`}</pre>
            <div className="row">
              <button className="btn btn-primary" onClick={() => logOut("safe")}>
                2. Log out (fixed)
              </button>
              <button
                className="btn"
                onClick={async () => {
                  const { message } = await (await fetch("/api/auth/logout-safe?everywhere=1", { method: "POST" })).json();
                  say(message);
                  await refresh();
                }}
              >
                Log out everywhere
              </button>
            </div>
            <p className="muted">Then replay: the copied id is worthless.</p>
          </>
        }
      />

      <ul className="log">
        {log.map((line, i) => (
          <li key={i}>{line}</li>
        ))}
      </ul>
    </>
  );
}
