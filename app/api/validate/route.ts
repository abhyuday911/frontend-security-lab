/**
 * The browser's checks (required, min, pattern) are skipped by anyone using fetch or curl.
 *   POST /api/validate?mode=unsafe  ❌ trusts the body
 *   POST /api/validate?mode=safe    ✅ zod schema at the trust boundary; rejects with field errors
 */
import { z } from "zod";
import { fakeDb, recordTransfer } from "@/lib/fake-db";
import { readJson } from "@/lib/request";

const Transfer = z.object({
  amount: z.number().positive().max(10_000).multipleOf(0.01),
  to: z.string().regex(/^[1-9A-HJ-NP-Za-km-z]{32,44}$/, "not a Solana address (base58, 32–44 chars)"),
  note: z.string().max(140).optional(),
});

export async function POST(request: Request) {
  const mode = new URL(request.url).searchParams.get("mode");
  const body = await readJson(request);

  if (mode === "unsafe") {
    const { amount, to } = (body ?? {}) as { amount: number; to: string };
    recordTransfer(Number(amount), String(to), "validation lesson (unsafe)"); // -500 ADDS money
    return Response.json({ ok: true, message: `Sent ${amount} to ${to}. Balance is now $${fakeDb.balance}.` });
  }

  const parsed = Transfer.safeParse(body);
  if (!parsed.success) {
    return Response.json({ ok: false, message: "Rejected", errors: z.flattenError(parsed.error).fieldErrors }, { status: 400 });
  }
  recordTransfer(parsed.data.amount, parsed.data.to, "validation lesson (safe)");
  return Response.json({ ok: true, message: `Sent ${parsed.data.amount}. Balance is now $${fakeDb.balance}.` });
}
