"use client";
/**
 * Your browser plays the wallet: it makes an Ed25519 key pair (the curve Solana uses) with Web Crypto.
 * The private key never leaves this tab, exactly like a real wallet.
 */
import { useRef, useState } from "react";
import { SideBySide } from "@/app/components/Lesson";

const toB64 = (buf: ArrayBuffer) => btoa(String.fromCharCode(...new Uint8Array(buf)));

type Signed = { publicKey: string; message: string; signature: string };

export function WalletDemo() {
  const keys = useRef<CryptoKeyPair | null>(null);
  const [lastUnsafe, setLastUnsafe] = useState<Signed | null>(null);
  const [lastSafe, setLastSafe] = useState<Signed | null>(null);
  const [unsafeLog, setUnsafeLog] = useState<string[]>([]);
  const [safeLog, setSafeLog] = useState<string[]>([]);
  const [shownMessage, setShownMessage] = useState("");

  async function wallet() {
    keys.current ??= (await crypto.subtle.generateKey({ name: "Ed25519" }, false, ["sign", "verify"])) as CryptoKeyPair;
    return keys.current;
  }

  async function sign(message: string): Promise<Signed> {
    const { privateKey, publicKey } = await wallet();
    setShownMessage(message); // what a real wallet popup would show you: READ IT before approving
    const signature = await crypto.subtle.sign({ name: "Ed25519" }, privateKey, new TextEncoder().encode(message));
    return { publicKey: toB64(await crypto.subtle.exportKey("spki", publicKey)), message, signature: toB64(signature) };
  }

  async function submit(mode: "unsafe" | "safe", signed: Signed) {
    const res = await fetch(`/api/wallet?mode=${mode}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(signed) });
    return (await res.json()).message as string;
  }

  async function signInUnsafe() {
    const signed = await sign("Sign in to Blink");
    setLastUnsafe(signed);
    const result = await submit("unsafe", signed);
    setUnsafeLog((l) => [`You: ${result}`, ...l]);
  }

  async function signInSafe() {
    const { nonce, expiresAt } = await (await fetch("/api/wallet", { cache: "no-store" })).json();
    const message = [`Blink wants you to sign in.`, `Domain: ${window.location.host}`, `Nonce: ${nonce}`, `Issued: ${new Date().toISOString()}`, `Expires: ${expiresAt}`].join("\n");
    const signed = await sign(message);
    setLastSafe(signed);
    const result = await submit("safe", signed);
    setSafeLog((l) => [`You: ${result}`, ...l]);
  }

  return (
    <>
      {shownMessage ? (
        <div className="output">
          <p className="muted">The wallet popup would show this message. Check the domain before you sign:</p>
          <pre>{shownMessage}</pre>
        </div>
      ) : null}
      <SideBySide
        broken={
          <>
            <pre>{`message = "Sign in to Blink"   // same every time`}</pre>
            <div className="row">
              <button className="btn btn-primary" onClick={signInUnsafe}>
                Sign in
              </button>
            </div>
            <ReplayButton mode="unsafe" signed={lastUnsafe} submit={submit} onResult={(m) => setUnsafeLog((l) => [`😈 Attacker replay: ${m}`, ...l])} />
            <ul className="log">
              {unsafeLog.map((line, i) => (
                <li key={i}>{line}</li>
              ))}
            </ul>
          </>
        }
        fixed={
          <>
            <pre>{`message = domain + one-time nonce + expiry`}</pre>
            <div className="row">
              <button className="btn btn-primary" onClick={signInSafe}>
                Sign in
              </button>
            </div>
            <ReplayButton mode="safe" signed={lastSafe} submit={submit} onResult={(m) => setSafeLog((l) => [`😈 Attacker replay: ${m}`, ...l])} />
            <ul className="log">
              {safeLog.map((line, i) => (
                <li key={i}>{line}</li>
              ))}
            </ul>
          </>
        }
      />
    </>
  );
}

function ReplayButton(props: { mode: "unsafe" | "safe"; signed: Signed | null; submit: (mode: "unsafe" | "safe", s: Signed) => Promise<string>; onResult: (message: string) => void }) {
  return (
    <button className="btn btn-red" disabled={!props.signed} onClick={async () => props.signed && props.onResult(await props.submit(props.mode, props.signed))}>
      Attacker replays the captured signature
    </button>
  );
}
