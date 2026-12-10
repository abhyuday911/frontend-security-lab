/**
 * The attacker's side of lesson 14. Pretend malware copied your session id when you logged in
 * (auth.stolenSessionId). This route tries to use that copy, exactly like the attacker would.
 */
import { auth, readSessionById } from "@/lib/auth-store";

export async function POST() {
  const session = readSessionById(auth.stolenSessionId);
  return Response.json(
    session
      ? { stillWorks: true, message: `😈 Stolen session still works: logged in as ${session.email}` }
      : { stillWorks: false, message: "🛡️ Stolen session is dead: the server no longer knows it" },
  );
}
