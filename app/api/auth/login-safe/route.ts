/**
 * ✅ FIXED login:
 *   - validates input shape (zod) before touching anything
 *   - rate limit: 5 failures per minute per email + IP, then 429 with Retry-After
 *   - one generic message for every failure (no account enumeration)
 *   - scrypt hash + constant-time compare, same timing for unknown emails
 *   - on success: a BRAND NEW session id (the old one is deleted), in an HttpOnly cookie
 */
import { z } from "zod";
import { auth, createSession, rateLimit, verifyLogin } from "@/lib/auth-store";
import { clientIp, readAuthCookie, readJson, setAuthCookie } from "@/lib/request";

const LoginInput = z.object({ email: z.email().max(254), password: z.string().min(1).max(200) });
const GENERIC_ERROR = "Email or password is wrong.";

export async function POST(request: Request) {
  const parsed = LoginInput.safeParse(await readJson(request));
  if (!parsed.success) return Response.json({ ok: false, message: GENERIC_ERROR }, { status: 400 });
  const { email, password } = parsed.data;

  const limit = rateLimit(`${email}|${clientIp(request)}`);
  if (limit.blocked) {
    return Response.json(
      { ok: false, message: `Too many attempts. Try again in ${limit.retryAfterSeconds}s.` },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } },
    );
  }

  const user = verifyLogin(email, password);
  if (!user) {
    limit.recordFailure();
    return Response.json({ ok: false, message: GENERIC_ERROR }, { status: 401 });
  }

  // Session fixation defence: never keep a session id from before login. Delete it and issue a new one.
  const previous = await readAuthCookie();
  if (previous) auth.sessions.delete(previous);
  await setAuthCookie(createSession(user.email));

  return Response.json({ ok: true, message: "Logged in. New session issued." });
}
