"use client";
/**
 * Get a real token, see its three parts, then attack it two ways and send it to both servers.
 * Note: decoding a JWT in the browser is fine for DISPLAY. Never use the decoded role for security decisions there.
 */
import { useState } from "react";

const b64urlDecode = (part: string) => {
  try {
    return JSON.stringify(JSON.parse(atob(part.replace(/-/g, "+").replace(/_/g, "/"))), null, 1);
  } catch {
    return "(not JSON)";
  }
};
const b64urlEncode = (obj: unknown) => btoa(JSON.stringify(obj)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

type Verdict = { unsafe: string; safe: string };

export function JwtDemo() {
  const [token, setToken] = useState("");
  const [verdict, setVerdict] = useState<Verdict | null>(null);

  async function issue() {
    const res = await fetch("/api/jwt", { cache: "no-store" });
    setToken((await res.json()).token);
    setVerdict(null);
  }

  function makeAdmin() {
    // Change the payload, keep the old signature. Easy to do, because the payload is just base64.
    const [head, body, sig] = token.split(".");
    const claims = JSON.parse(atob(body.replace(/-/g, "+").replace(/_/g, "/")));
    setToken(`${head}.${b64urlEncode({ ...claims, role: "admin" })}.${sig}`);
    setVerdict(null);
  }

  function algNone() {
    // The classic: claim "no algorithm", drop the signature, hope the server believes the header.
    const [, body] = token.split(".");
    const claims = JSON.parse(atob(body.replace(/-/g, "+").replace(/_/g, "/")));
    setToken(`${b64urlEncode({ alg: "none", typ: "JWT" })}.${b64urlEncode({ ...claims, role: "admin" })}.`);
    setVerdict(null);
  }

  async function send() {
    const post = (mode: string) =>
      fetch(`/api/jwt?mode=${mode}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ token }) }).then((r) => r.json());
    const [unsafe, safe] = await Promise.all([post("unsafe"), post("safe")]);
    setVerdict({ unsafe: unsafe.message, safe: safe.message });
  }

  const [head, body, sig] = token ? token.split(".") : ["", "", ""];

  return (
    <>
      <div className="row">
        <button className="btn btn-primary" onClick={issue}>
          1. Get a token
        </button>
        <button className="btn btn-red" onClick={makeAdmin} disabled={!token}>
          2a. Tamper: role → admin
        </button>
        <button className="btn btn-red" onClick={algNone} disabled={!token}>
          2b. Attack: alg → none
        </button>
        <button className="btn" onClick={send} disabled={!token}>
          3. Send to both servers
        </button>
      </div>

      {token ? (
        <div className="side-by-side">
          <div className="panel">
            <h2>Header (readable by anyone)</h2>
            <pre>{b64urlDecode(head)}</pre>
            <h2>Payload (readable by anyone)</h2>
            <pre>{b64urlDecode(body)}</pre>
          </div>
          <div className="panel">
            <h2>Signature (only the server can make this)</h2>
            <pre>{sig || "(empty)"}</pre>
            <h2>The whole token</h2>
            <pre>{token}</pre>
          </div>
        </div>
      ) : null}

      {verdict ? (
        <div className="side-by-side">
          <section className="panel panel-broken">
            <h2>Broken server: decode and trust</h2>
            <p className={verdict.unsafe.includes("ADMIN") ? "hacked" : ""}>{verdict.unsafe}</p>
          </section>
          <section className="panel panel-fixed">
            <h2>Fixed server: verify first</h2>
            <p className="safe">{verdict.safe}</p>
          </section>
        </div>
      ) : null}
    </>
  );
}
