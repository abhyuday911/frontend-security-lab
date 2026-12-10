/**
 * "After login, go to ?next=…" is everywhere. Without a check it's an OPEN REDIRECT:
 * a phishing email links to YOUR real domain, which then bounces the victim to the attacker's fake page.
 *
 *   /api/redirect?mode=unsafe&next=<anything>   ❌ goes anywhere
 *   /api/redirect?mode=safe&next=<path>         ✅ only paths on this site
 */
export function GET(request: Request) {
  const url = new URL(request.url);
  const next = url.searchParams.get("next") ?? "/";
  const target = url.searchParams.get("mode") === "unsafe" ? next : safeNextPath(next);
  return Response.redirect(new URL(target, url.origin), 303);
}

/** Only "/something" on our own site. Rejects "//evil.com" and "/\evil.com", which browsers treat as other sites. */
function safeNextPath(next: string) {
  const isLocalPath = next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\");
  return isLocalPath ? next : "/lessons/oauth?blocked=1";
}
