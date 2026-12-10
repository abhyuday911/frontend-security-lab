/**
 * ❌ BROKEN: a PERSONAL answer marked "public, cache for a day".
 * Any shared cache between users and the server (office proxy, CDN) may store it and hand
 * this user's data, or their logout cookie, to the next person who asks.
 */
import { connection } from "next/server";
import { DEMO_USER } from "@/lib/session";

export async function GET() {
  await connection(); // answer at request time, so these exact headers are what the browser gets
  return Response.json(DEMO_USER, { headers: { "Cache-Control": "public, s-maxage=86400" } });
}
