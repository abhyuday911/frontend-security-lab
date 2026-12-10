"use client";
/**
 * Your browser plays the authenticator app: same secret, same math (HMAC-SHA1 over the 30-second step).
 * Type the code it shows and the server checks it.
 */
import { useEffect, useState } from "react";

function hexToBytes(hex: string): Uint8Array<ArrayBuffer> {
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < bytes.length; i++) bytes[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  return bytes;
}

async function totp(secret: Uint8Array<ArrayBuffer>, step: number) {
  const counter = new ArrayBuffer(8);
  new DataView(counter).setBigUint64(0, BigInt(step));
  const key = await crypto.subtle.importKey("raw", secret, { name: "HMAC", hash: "SHA-1" }, false, ["sign"]);
  const hmac = new Uint8Array(await crypto.subtle.sign("HMAC", key, counter));
  const offset = hmac[hmac.length - 1] & 0x0f;
  const binary = new DataView(hmac.buffer).getUint32(offset) & 0x7fffffff;
  return String(binary % 1_000_000).padStart(6, "0");
}

export function TotpDemo() {
  const [secret, setSecret] = useState<Uint8Array<ArrayBuffer> | null>(null);
  const [code, setCode] = useState("······");
  const [secondsLeft, setSecondsLeft] = useState(30);
  const [typed, setTyped] = useState("");
  const [result, setResult] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/totp", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => setSecret(hexToBytes(d.secretHex)));
  }, []);

  useEffect(() => {
    if (!secret) return;
    const tick = async () => {
      const now = Date.now() / 1000;
      setSecondsLeft(30 - Math.floor(now % 30));
      setCode(await totp(secret, Math.floor(now / 30)));
    };
    void tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [secret]);

  async function verify() {
    const res = await fetch("/api/totp", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ code: typed }) });
    setResult((await res.json()).message);
  }

  return (
    <div className="side-by-side">
      <div className="panel">
        <h2>
          <span className="live-dot" /> Authenticator app
        </h2>
        <p className="totp-code">{code}</p>
        <p className="muted">new code in {secondsLeft}s</p>
      </div>
      <div className="panel">
        <h2>The app asks for your code</h2>
        <input type="text" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={typed} onChange={(e) => setTyped(e.target.value.replace(/\D/g, ""))} placeholder="123456" />
        <div className="row">
          <button className="btn btn-primary" onClick={verify}>
            Verify
          </button>
          {result ? <span className={result.startsWith("Code") ? "safe" : "hacked"}>{result}</span> : null}
        </div>
      </div>
    </div>
  );
}
