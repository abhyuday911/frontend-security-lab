/** The CSRF lesson's balance and recent transfers. POST resets them. */
import { fakeDb } from "@/lib/fake-db";

export async function GET() {
  return Response.json({ balance: fakeDb.balance, transfers: fakeDb.transfers });
}

export async function POST() {
  fakeDb.balance = 1000;
  fakeDb.transfers = [];
  return new Response(null, { status: 204 });
}
