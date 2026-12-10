/**
 * ❌ BROKEN login. Three classic mistakes:
 *   1. Passwords stored and compared as plain text (a database leak = every password leaked).
 *   2. Different messages for "no such email" and "wrong password": attackers learn which emails have accounts.
 *   3. No rate limit: a script can try millions of passwords.
 */
import { auth } from "@/lib/auth-store";
import { readJson } from "@/lib/request";

export async function POST(request: Request) {
  const body = (await readJson(request)) as { email?: string; password?: string } | null;
  const stored = auth.plainTextUsers.get(String(body?.email ?? ""));
  if (stored === undefined) return Response.json({ ok: false, message: "No account with that email." }, { status: 404 });
  if (stored !== body?.password) return Response.json({ ok: false, message: "Wrong password." }, { status: 401 });
  return Response.json({ ok: true, message: "Logged in." });
}
