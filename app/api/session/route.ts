/**
 * Fake login. Sets three session cookies so the lessons can compare them, plus the CSRF token.
 *
 *   POST   /api/session  → log in (sets cookies, and returns a token the BAD demo puts in localStorage)
 *   GET    /api/session  → which cookies did the SERVER receive? (names only, never values)
 *   DELETE /api/session  → log out
 */
import { cookies } from "next/headers";
import { COOKIE, newToken } from "@/lib/session";

export async function POST() {
  const jar = await cookies();
  const sessionId = newToken();

  // ✅ The good cookie: JavaScript can't read it, https only, not sent with other sites' POSTs.
  jar.set(COOKIE.good, sessionId, { httpOnly: true, secure: true, sameSite: "lax", path: "/" });

  // ❌ No HttpOnly: any script on the page (including an XSS attack) can read document.cookie.
  jar.set(COOKIE.readable, sessionId, { httpOnly: false, secure: true, sameSite: "lax", path: "/" });

  // ❌ SameSite=None: the browser attaches it to requests that OTHER sites trigger. That enables CSRF.
  jar.set(COOKIE.weak, sessionId, { httpOnly: true, secure: true, sameSite: "none", path: "/" });

  // The CSRF token: the server renders it into our own forms. Another site can't read it, so can't send it.
  jar.set(COOKIE.csrf, newToken(), { httpOnly: true, secure: true, sameSite: "strict", path: "/" });

  // ❌ The bad pattern: hand the token to JavaScript so it can be kept in localStorage.
  return Response.json({ tokenForLocalStorage: sessionId });
}

export async function GET() {
  const jar = await cookies();
  return Response.json({
    [COOKIE.good]: jar.has(COOKIE.good),
    [COOKIE.readable]: jar.has(COOKIE.readable),
    [COOKIE.weak]: jar.has(COOKIE.weak),
    [COOKIE.csrf]: jar.has(COOKIE.csrf),
  });
}

export async function DELETE() {
  const jar = await cookies();
  for (const name of Object.values(COOKIE)) jar.delete(name);
  return new Response(null, { status: 204 });
}
