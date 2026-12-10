/**
 * GET  /api/jwt                 → issue a token for the demo user (role: user, 15 minutes)
 * POST /api/jwt?mode=unsafe     → ❌ decode and trust the role
 * POST /api/jwt?mode=safe       → ✅ verify signature, algorithm and expiry first
 *
 * (A real app sends the token in an HttpOnly cookie, see lesson 3. Here it's shown in the page so you can tamper with it.)
 */
import { decodeOnly, signJwt, verifyJwt } from "@/lib/jwt";
import { readJson } from "@/lib/request";

export async function GET() {
  const token = signJwt({ sub: "noob_trader", role: "user", exp: Math.floor(Date.now() / 1000) + 15 * 60 });
  return Response.json({ token }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  const mode = new URL(request.url).searchParams.get("mode");
  const body = (await readJson(request)) as { token?: string } | null;
  const token = String(body?.token ?? "");

  if (mode === "unsafe") {
    const claims = decodeOnly(token);
    if (!claims) return Response.json({ ok: false, message: "unreadable token" });
    return Response.json({ ok: true, message: claims.role === "admin" ? "😈 Welcome, ADMIN. (Nobody checked the signature.)" : `Hello ${claims.sub} (${claims.role})` });
  }

  const result = verifyJwt(token);
  if ("error" in result) return Response.json({ ok: false, message: `🛡️ Rejected: ${result.error}` });
  return Response.json({ ok: true, message: `Verified: ${result.claims.sub} (${result.claims.role})` });
}
