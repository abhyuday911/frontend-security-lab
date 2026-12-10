/**
 * ❌ BROKEN logout: only deletes the cookie in THIS browser.
 * The session still exists on the server, so anyone holding a copy of the id stays logged in.
 */
import { clearAuthCookie } from "@/lib/request";

export async function POST() {
  await clearAuthCookie();
  return Response.json({ ok: true, message: "Cookie deleted (but the session lives on, server-side)." });
}
