/**
 * ✅ OK for PUBLIC data: any site may read this, but cookies are never involved.
 * "*" can't be combined with credentials; browsers refuse that, which keeps this safe.
 */
import { connection } from "next/server";
import { json } from "../cors-helpers";

export async function GET() {
  await connection(); // answer at request time, so these exact headers are what the browser gets
  return json({ sol: 60.5, eth: 1480, note: "public prices, fine for anyone to read" }, { "Access-Control-Allow-Origin": "*" });
}
