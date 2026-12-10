/**
 * ✅ FIXED: personal data is never stored by any cache.
 * "private" keeps shared caches out; "no-store" keeps even the browser from saving it.
 */
import { connection } from "next/server";
import { DEMO_USER } from "@/lib/session";

export async function GET() {
  await connection(); // answer at request time, so these exact headers are what the browser gets
  return Response.json(DEMO_USER, { headers: { "Cache-Control": "private, no-store" } });
}
