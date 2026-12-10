/** Counts clicks on the frameable page's "Delete my account" button (harmless). */
import { fakeDb } from "@/lib/fake-db";

export async function GET() {
  return Response.json({ deleteClicks: fakeDb.deleteClicks });
}

export async function POST() {
  fakeDb.deleteClicks += 1;
  return Response.json({ deleteClicks: fakeDb.deleteClicks });
}
