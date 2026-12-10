/**
 * Password reset, broken vs fixed.  POST /api/reset?mode=unsafe|safe
 *   { action: "request", email }          → "sends" a reset email (shown in the page's fake inbox)
 *   { action: "use", token }              → uses the link
 *
 * (The demo never really changes the password, so lesson 13's login keeps working.)
 */
import { randomBytes } from "node:crypto";
import { auth, sha256 } from "@/lib/auth-store";
import { readJson } from "@/lib/request";

const TOKEN_TTL_MS = 15 * 60 * 1000;

export async function POST(request: Request) {
  const mode = new URL(request.url).searchParams.get("mode");
  const body = (await readJson(request)) as { action?: string; email?: string; token?: string } | null;
  const email = String(body?.email ?? "");
  const token = String(body?.token ?? "");
  return Response.json(mode === "unsafe" ? unsafe(body?.action, email, token) : safe(body?.action, email, token));
}

function unsafe(action: string | undefined, email: string, token: string) {
  if (action === "request") {
    // ❌ Tells the world which emails have accounts.
    if (!auth.plainTextUsers.has(email)) return { ok: false, message: "No account found with that email." };
    // ❌ A counter: whoever sees one token can guess the next. ❌ Stored as-is. ❌ Never expires.
    const next = String(++auth.unsafeResetCounter);
    auth.unsafeResetTokens.set(next, email);
    return { ok: true, message: "Reset email sent.", inbox: next };
  }
  // ❌ Works forever, any number of times.
  const owner = auth.unsafeResetTokens.get(token);
  return owner ? { ok: true, message: `😈 Password reset for ${owner} (token still valid)` } : { ok: false, message: "Invalid token" };
}

function safe(action: string | undefined, email: string, token: string) {
  if (action === "request") {
    const message = "If an account exists for that email, we sent a reset link."; // ✅ same answer either way
    if (!auth.users.has(email)) return { ok: true, message };
    const fresh = randomBytes(32).toString("base64url"); // ✅ 256 random bits: unguessable
    auth.resetTokens.set(sha256(fresh), { email, expiresAt: Date.now() + TOKEN_TTL_MS, used: false }); // ✅ store only a hash
    return { ok: true, message, inbox: fresh };
  }
  const record = auth.resetTokens.get(sha256(token));
  if (!record) return { ok: false, message: "🛡️ Invalid link" };
  if (record.used) return { ok: false, message: "🛡️ This link was already used" };
  if (Date.now() > record.expiresAt) return { ok: false, message: "🛡️ This link expired" };
  record.used = true; // ✅ single use
  // ✅ A reset logs the account out everywhere: an attacker's stolen session dies with the old password.
  for (const [id, session] of auth.sessions) if (session.email === record.email) auth.sessions.delete(id);
  return { ok: true, message: `Password reset for ${record.email}. Link used up; all sessions revoked.` };
}
