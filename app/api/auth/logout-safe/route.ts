/**
 * ✅ FIXED logout: delete the session on the SERVER, then the cookie.
 * Every copy of the id (stolen or not) is now worthless. "Log out everywhere" = delete all of the user's sessions.
 */
import { auth } from "@/lib/auth-store";
import { clearAuthCookie, readAuthCookie } from "@/lib/request";

export async function POST(request: Request) {
  const everywhere = new URL(request.url).searchParams.get("everywhere") === "1";
  const id = await readAuthCookie();
  const email = id ? auth.sessions.get(id)?.email : undefined;

  if (everywhere && email) {
    for (const [sessionId, session] of auth.sessions) if (session.email === email) auth.sessions.delete(sessionId);
  } else if (id) {
    auth.sessions.delete(id);
  }
  await clearAuthCookie();
  return Response.json({ ok: true, message: everywhere ? "Every session for this account was revoked." : "Session revoked on the server." });
}
