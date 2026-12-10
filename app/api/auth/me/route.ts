/** Who am I? Reads the HttpOnly lab_auth cookie and looks the session up on the SERVER. */
import { auth, fingerprint, readSessionById, SESSION_IDLE_MS, SESSION_MAX_MS } from "@/lib/auth-store";
import { readAuthCookie } from "@/lib/request";

export async function GET() {
  const id = await readAuthCookie();
  const session = readSessionById(id);
  return Response.json(
    {
      loggedIn: Boolean(session),
      email: session?.email ?? null,
      sessionFingerprint: session ? fingerprint(id) : null, // never the id itself
      activeSessions: auth.sessions.size,
      idleTimeoutMinutes: SESSION_IDLE_MS / 60000,
      absoluteTimeoutHours: SESSION_MAX_MS / 3600000,
    },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
