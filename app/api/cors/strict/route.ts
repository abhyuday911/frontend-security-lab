/**
 * ✅ FIXED: private data, readable only by origins on an allowlist (here: this app itself).
 * The attacker's page can still SEND the request, but the browser won't let its script READ the answer.
 */
import { json, profileIfLoggedIn } from "../cors-helpers";

export async function GET(request: Request) {
  const origin = request.headers.get("origin");
  const ourOrigin = new URL(request.url).origin;
  const allowed = origin === ourOrigin; // a real app: a short list of exact origins from config

  const headers: Record<string, string> = allowed
    ? { "Access-Control-Allow-Origin": origin, "Access-Control-Allow-Credentials": "true" }
    : {}; // no CORS headers = browsers block cross-site scripts from reading the response

  return json(await profileIfLoggedIn(), headers);
}
