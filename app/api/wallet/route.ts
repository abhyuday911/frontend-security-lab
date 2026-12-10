/**
 * Wallet sign-in ("Sign-In With Solana/Ethereum"): the wallet signs a text message; the server checks the signature.
 *
 *   GET  /api/wallet               → a fresh one-time nonce for the message
 *   POST /api/wallet?mode=unsafe   → ❌ accepts a signature over a fixed message (replayable forever)
 *   POST /api/wallet?mode=safe     → ✅ message must name THIS domain + an unused, unexpired nonce we issued
 */
import { createPublicKey, randomBytes, verify } from "node:crypto";
import { auth } from "@/lib/auth-store";
import { readJson } from "@/lib/request";

const STATIC_MESSAGE = "Sign in to Blink";
const NONCE_TTL_MS = 5 * 60 * 1000;

export async function GET() {
  const nonce = randomBytes(16).toString("hex");
  auth.walletNonces.set(nonce, { expiresAt: Date.now() + NONCE_TTL_MS, used: false });
  return Response.json({ nonce, expiresAt: new Date(Date.now() + NONCE_TTL_MS).toISOString() }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  const mode = new URL(request.url).searchParams.get("mode");
  const body = (await readJson(request)) as { publicKey?: string; message?: string; signature?: string } | null;
  if (!body?.publicKey || !body.message || !body.signature) return Response.json({ ok: false, message: "missing fields" }, { status: 400 });

  if (!signatureIsValid(body.publicKey, body.message, body.signature)) {
    return Response.json({ ok: false, message: "🛡️ Bad signature" });
  }

  if (mode === "unsafe") {
    if (body.message !== STATIC_MESSAGE) return Response.json({ ok: false, message: "unexpected message" });
    auth.usedStaticSignatures += 1;
    return Response.json({ ok: true, message: `Signed in (time #${auth.usedStaticSignatures} this exact signature was accepted)` });
  }

  // ✅ The message must be for US, carry a nonce WE issued, and that nonce must be fresh and unused.
  const host = request.headers.get("host");
  const domain = /^Domain: (.+)$/m.exec(body.message)?.[1];
  const nonce = /^Nonce: ([0-9a-f]+)$/m.exec(body.message)?.[1];
  if (domain !== host) return Response.json({ ok: false, message: `🛡️ Rejected: message is for "${domain}", not ${host}` });
  const issued = nonce ? auth.walletNonces.get(nonce) : undefined;
  if (!issued) return Response.json({ ok: false, message: "🛡️ Rejected: unknown nonce" });
  if (issued.used) return Response.json({ ok: false, message: "🛡️ Rejected: nonce already used (replay)" });
  if (Date.now() > issued.expiresAt) return Response.json({ ok: false, message: "🛡️ Rejected: nonce expired" });
  issued.used = true;
  return Response.json({ ok: true, message: "Signed in with a fresh, one-time message" });
}

function signatureIsValid(publicKeySpkiB64: string, message: string, signatureB64: string) {
  try {
    const key = createPublicKey({ key: Buffer.from(publicKeySpkiB64, "base64"), format: "der", type: "spki" });
    return verify(null, Buffer.from(message), key, Buffer.from(signatureB64, "base64"));
  } catch {
    return false;
  }
}
