/**
 * ❌ BROKEN: copies whatever Origin asked into Access-Control-Allow-Origin AND allows credentials.
 * That's "any site may read logged-in users' private data". A very common mistake when someone
 * just wants the CORS error to go away.
 */
import { json, profileIfLoggedIn } from "../cors-helpers";

export async function GET(request: Request) {
  const origin = request.headers.get("origin") ?? "*";
  return json(await profileIfLoggedIn(), {
    "Access-Control-Allow-Origin": origin, // ❌ echoes the attacker's origin back
    "Access-Control-Allow-Credentials": "true", // ❌ with the victim's cookies
  });
}
