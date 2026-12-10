"use server";
/**
 * The Next.js way: a Server Action. Next.js checks the request's Origin header against your Host
 * for every Server Action, so another site's page can't call it. You still check the session yourself
 * (an action is a public endpoint, like an API route).
 */
import { cookies } from "next/headers";
import { recordTransfer } from "@/lib/fake-db";
import { COOKIE } from "@/lib/session";

export async function transferWithServerAction(formData: FormData) {
  const loggedIn = (await cookies()).has(COOKIE.good);
  if (!loggedIn) return; // a real app returns an error the form can show

  const amount = Number(formData.get("amount") ?? 0);
  if (!Number.isFinite(amount) || amount <= 0) return; // never trust form input
  recordTransfer(amount, String(formData.get("to") ?? "?"), "you (server action)");
}
