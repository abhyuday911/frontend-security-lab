/**
 * GET  → the shared secret, as an authenticator app would get it from the setup QR code (shown ONCE in real apps)
 * POST → check a 6-digit code. Real apps also rate-limit this (only 1,000,000 possible codes).
 */
import { TOTP_SECRET, verifyTotp } from "@/lib/totp";
import { readJson } from "@/lib/request";

export async function GET() {
  return Response.json({ secretHex: TOTP_SECRET.toString("hex") }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  const body = (await readJson(request)) as { code?: string } | null;
  const ok = /^\d{6}$/.test(String(body?.code ?? "")) && verifyTotp(String(body?.code));
  return Response.json({ ok, message: ok ? "Code accepted" : "Wrong or expired code" });
}
