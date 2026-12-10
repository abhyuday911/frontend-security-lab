/**
 * ✅ FIXED transfer endpoint. Three locks; the attacker's site can't open any of them:
 *   1. It reads lab_session (SameSite=Lax): the browser does NOT attach it to other sites' POSTs.
 *   2. The form must carry the CSRF token, which only OUR pages can render (other sites can't read it).
 *   3. The Origin header must be our own site. Browsers set it; a page can't fake it.
 */
import { cookies } from "next/headers";
import { recordTransfer, fakeDb } from "@/lib/fake-db";
import { COOKIE, isSameOrigin } from "@/lib/session";
import { transferResponse } from "../transfer-response";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return transferResponse(request, 403, "Blocked: the request came from another site (Origin check).");

  const jar = await cookies();
  if (!jar.has(COOKIE.good)) return transferResponse(request, 401, "Blocked: no lab_session cookie (SameSite=Lax wasn't sent).");

  const form = await request.formData();
  if (form.get("csrf") !== jar.get(COOKIE.csrf)?.value) return transferResponse(request, 403, "Blocked: missing or wrong CSRF token.");

  const amount = Number(form.get("amount") ?? 0);
  const to = String(form.get("to") ?? "?");
  recordTransfer(amount, to, "you (safe form)");
  return transferResponse(request, 200, `Sent $${amount} to ${to}. Balance is now $${fakeDb.balance}.`);
}
