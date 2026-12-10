"use client";
/**
 * Log in, then play the attacker: "steal" runs the same code an XSS attack would run in this page.
 * BROKEN side: what a script can grab (localStorage token, non-HttpOnly cookie).
 * FIXED side:  the HttpOnly cookie the server still receives, but no script can see.
 */
import { useState } from "react";
import { SideBySide } from "@/app/components/Lesson";

const STORAGE_KEY = "lab_token"; // the bad pattern's localStorage key

export function CookieDemo() {
  const [stolen, setStolen] = useState<{ cookie: string; storage: string | null } | null>(null);
  const [serverSees, setServerSees] = useState<Record<string, boolean> | null>(null);

  async function logIn() {
    const res = await fetch("/api/session", { method: "POST" });
    const { tokenForLocalStorage } = await res.json();
    localStorage.setItem(STORAGE_KEY, tokenForLocalStorage); // ❌ the bad pattern
    setStolen(null);
    await checkServer();
  }

  async function logOut() {
    await fetch("/api/session", { method: "DELETE" });
    localStorage.removeItem(STORAGE_KEY);
    setStolen(null);
    await checkServer();
  }

  function steal() {
    // This is all an attacker's script needs. It runs with the same powers as your own code.
    setStolen({ cookie: document.cookie, storage: localStorage.getItem(STORAGE_KEY) });
  }

  async function checkServer() {
    const res = await fetch("/api/session", { cache: "no-store" });
    setServerSees(await res.json());
  }

  return (
    <>
      <div className="row">
        <button className="btn btn-green" onClick={logIn}>
          1. Log in
        </button>
        <button className="btn btn-red" onClick={steal}>
          2. Run the attacker&apos;s script
        </button>
        <button className="btn" onClick={checkServer}>
          3. What does the server receive?
        </button>
        <button className="btn" onClick={logOut}>
          Log out
        </button>
      </div>

      <SideBySide
        broken={
          <>
            <p>What the attacker&apos;s script grabbed:</p>
            <div className="output">
              {stolen === null ? (
                <span className="muted">Click step 2.</span>
              ) : (
                <>
                  <div>
                    <code>document.cookie</code> → <span className="hacked">{stolen.cookie || "(nothing)"}</span>
                  </div>
                  <div>
                    <code>localStorage.{STORAGE_KEY}</code> → <span className="hacked">{stolen.storage ?? "(nothing)"}</span>
                  </div>
                </>
              )}
            </div>
            <p className="muted">
              The script can send these to the attacker&apos;s server and log in as you from anywhere, any time.
            </p>
          </>
        }
        fixed={
          <>
            <p>
              Cookies the <b>server</b> received (the browser sends HttpOnly cookies, but never shows them to scripts):
            </p>
            <div className="output">
              {serverSees === null ? (
                <span className="muted">Click step 3.</span>
              ) : (
                Object.entries(serverSees).map(([name, present]) => (
                  <div key={name}>
                    <code>{name}</code> {present ? <span className="badge badge-green">received</span> : <span className="badge badge-red">missing</span>}
                  </div>
                ))
              )}
            </div>
            <p className="muted">
              <code>lab_session</code> is received by the server but never appears in <code>document.cookie</code>. An attacker
              can&apos;t take it away.
            </p>
          </>
        }
      />
    </>
  );
}
