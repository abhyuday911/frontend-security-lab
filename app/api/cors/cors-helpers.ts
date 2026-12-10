/** The secret profile the CORS lesson protects, and a tiny helper for JSON + headers. */
import { cookies } from "next/headers";
import { COOKIE, DEMO_USER } from "@/lib/session";

export async function profileIfLoggedIn() {
  // lab_session_weak is SameSite=None, so it IS sent with the attacker's fetch(..., { credentials: "include" }).
  // Whether the attacker can READ the answer is up to CORS.
  return (await cookies()).has(COOKIE.weak) ? DEMO_USER : { error: "not logged in" };
}

export function json(body: unknown, headers: Record<string, string>) {
  return Response.json(body, { headers: { ...headers, Vary: "Origin" } });
}
