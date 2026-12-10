/**
 * ❌ BROKEN transfer endpoint. It trusts the cookie alone.
 * The cookie it reads (lab_session_weak) is SameSite=None, so the browser attaches it even when
 * the form was submitted by ANOTHER site. That site can move your money without you knowing.
 */
import { cookies } from "next/headers";
import { recordTransfer, fakeDb } from "@/lib/fake-db";
import { COOKIE, isSameOrigin } from "@/lib/session";
import { transferResponse } from "../transfer-response";

export async function POST(request: Request) {
  const loggedIn = (await cookies()).has(COOKIE.weak);
  if (!loggedIn) return transferResponse(request, 401, "Not logged in. Log in on the cookies lesson first.");

  const form = await request.formData();
  const amount = Number(form.get("amount") ?? 0);
  const to = String(form.get("to") ?? "?");

  recordTransfer(amount, to, isSameOrigin(request) ? "you (unsafe form)" : "😈 ANOTHER SITE (CSRF)");
  return transferResponse(request, 200, `Sent $${amount} to ${to}. Balance is now $${fakeDb.balance}.`);
}
