/**
 * proxy.ts runs BEFORE every page request (Next.js 16 renamed middleware.ts to proxy.ts).
 * It is the one place this lab sets security headers, so you can read them all at once.
 *
 *  browser ──request──▶ proxy.ts ──adds headers──▶ page renders ──▶ browser obeys headers
 *
 * A few lesson pages switch ONE protection off on purpose, so you can watch the attack work.
 * They are listed in LESSON_SWITCHES below. Everything else gets the full set.
 */
import { NextRequest, NextResponse } from "next/server";

const LESSON_SWITCHES = {
  // XSS lesson: the same broken page, but with no CSP seatbelt. The injected code runs.
  noCsp: ["/lessons/xss/no-csp"],
  // CSP lesson: the policy only REPORTS what it would block. Nothing is blocked.
  reportOnlyCsp: ["/lessons/csp/report-only"],
  // Clickjacking lesson: this page may be framed by any site (the broken version).
  frameable: ["/lessons/clickjacking/frameable"],
  // Links lesson: no COOP header, so a page you open can still reach back to this tab.
  noCoop: ["/lessons/links"],
  // postMessage lesson: this page embeds a frame from the pretend attacker site.
  embedsAttacker: ["/lessons/postmessage"],
  // Hardening lesson: Trusted Types in report-only mode (reports raw strings sent to innerHTML & co.).
  trustedTypesReportOnly: ["/lessons/hardening"],
};

export function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const is = (list: string[]) => list.includes(path);

  // A nonce is a random one-time password for scripts. A new one on every request,
  // so an attacker can never guess it. Next.js stamps it on its own <script> tags.
  const nonce = btoa(crypto.randomUUID());

  // The pretend attacker site: the same server, reached as 127.0.0.1 instead of localhost.
  // To the browser these are two different sites, which makes the attacks real.
  const attackerOrigin = `http://127.0.0.1:${request.nextUrl.port}`;

  const csp = buildCsp({
    nonce,
    isDev: process.env.NODE_ENV === "development",
    frameable: is(LESSON_SWITCHES.frameable),
    extraFrameSrc: is(LESSON_SWITCHES.embedsAttacker) ? attackerOrigin : "",
  });

  // Next.js reads the CSP from the REQUEST headers to find the nonce while rendering.
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", csp);

  const response = NextResponse.next({ request: { headers: requestHeaders } });
  const set = (name: string, value: string) => response.headers.set(name, value);

  // 1. CSP: the guest list for scripts, styles, frames and connections.
  if (is(LESSON_SWITCHES.reportOnlyCsp)) set("Content-Security-Policy-Report-Only", csp);
  else if (!is(LESSON_SWITCHES.noCsp)) set("Content-Security-Policy", csp);
  if (is(LESSON_SWITCHES.trustedTypesReportOnly)) {
    set("Content-Security-Policy-Report-Only", "require-trusted-types-for 'script'; report-uri /api/csp-report");
  }

  // 2. Clickjacking: the old header that does what CSP frame-ancestors does, for old browsers.
  if (!is(LESSON_SWITCHES.frameable)) set("X-Frame-Options", "DENY");

  // 3. HTTPS only: browsers remember to never use plain http for this site (ignored on localhost).
  set("Strict-Transport-Security", "max-age=63072000; includeSubDomains; preload");

  // 4. Don't guess file types: a text file uploaded as .jpg can't be run as a script.
  set("X-Content-Type-Options", "nosniff");

  // 5. Don't leak full URLs (which can hold ids or tokens) to other sites you link to.
  set("Referrer-Policy", "strict-origin-when-cross-origin");

  // 6. Turn off powerful browser features this site never uses.
  set("Permissions-Policy", "camera=(), microphone=(), geolocation=(), payment=()");

  // 7. Popups you open (and pages that open you) can't reach into this tab's window.
  if (!is(LESSON_SWITCHES.noCoop)) set("Cross-Origin-Opener-Policy", "same-origin");

  return response;
}

function buildCsp(options: {
  nonce: string;
  isDev: boolean;
  frameable: boolean;
  extraFrameSrc: string;
}) {
  const { nonce, isDev, frameable, extraFrameSrc } = options;
  return [
    // Fallback for anything not listed below: only this site.
    `default-src 'self'`,
    // Scripts: only ones carrying today's nonce. 'strict-dynamic' lets those load their own chunks.
    // React needs 'unsafe-eval' in dev only, for better error messages.
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isDev ? " 'unsafe-eval'" : ""}`,
    // Styles: our stylesheet files, plus inline styles Next.js stamps with the nonce.
    `style-src 'self' 'nonce-${nonce}'`,
    `img-src 'self' data:`,
    // fetch() and WebSockets may only talk to this site. A real app lists its API and socket hosts.
    `connect-src 'self'`,
    // Frames this page may embed.
    `frame-src 'self' ${extraFrameSrc}`.trim(),
    // Old plugin tags (<object>, <embed>) are never needed today.
    `object-src 'none'`,
    // Stops an injected <base href> from redirecting every relative link.
    `base-uri 'self'`,
    // Forms may only submit to this site.
    `form-action 'self'`,
    // Who may put THIS page in a frame. 'none' = nobody. That's the clickjacking defence.
    `frame-ancestors ${frameable ? "*" : "'none'"}`,
    // Where the browser sends a report each time it blocks something.
    `report-uri /api/csp-report`,
    // In production you'd add: upgrade-insecure-requests (left out: it breaks plain-http localhost demos).
  ].join("; ");
}

export const config = {
  matcher: [
    {
      // Run on pages only. Skip API routes, Next's static files, and files with an extension
      // (like /evil.html, our pretend attacker page, which must NOT get our protections).
      source: "/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)",
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
};
