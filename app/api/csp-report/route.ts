/**
 * Browsers POST here each time the CSP blocks (or, in report-only mode, would block) something.
 * The body looks like: { "csp-report": { "blocked-uri": "inline", "violated-directive": "script-src-attr", ... } }
 */
import { fakeDb } from "@/lib/fake-db";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const report = body?.["csp-report"];
  if (report) {
    fakeDb.cspReports.unshift({
      blocked: report["blocked-uri"] || "inline",
      directive: report["effective-directive"] || report["violated-directive"] || "?",
      page: new URL(report["document-uri"] || "http://x/").pathname,
      at: new Date().toISOString(),
    });
    fakeDb.cspReports = fakeDb.cspReports.slice(0, 20); // keep the list bounded
  }
  return new Response(null, { status: 204 });
}

export async function GET() {
  return Response.json(fakeDb.cspReports);
}

export async function DELETE() {
  fakeDb.cspReports = [];
  return new Response(null, { status: 204 });
}
