/**
 * Cookie names and helpers shared by the cookie, CSRF and CORS lessons.
 *
 * Logging in sets THREE session cookies, so you can compare them side by side:
 *
 *   lab_session          HttpOnly + Secure + SameSite=Lax   ← the GOOD one
 *   lab_session_readable Secure + SameSite=Lax (no HttpOnly) ← JavaScript can read it (XSS can steal it)
 *   lab_session_weak     HttpOnly + Secure + SameSite=None  ← sent along with requests from OTHER sites (CSRF)
 *
 * Plus lab_csrf: a random value the page must send back with every form (the CSRF token).
 */
import { cookies } from "next/headers";

export const COOKIE = {
  good: "lab_session",
  readable: "lab_session_readable",
  weak: "lab_session_weak",
  csrf: "lab_csrf",
} as const;

// The fake logged-in user. A real app looks the session id up in a database.
export const DEMO_USER = { name: "noob_trader", email: "noob@example.com", secretNote: "my seed phrase is in a drawer" };

export function newToken() {
  return crypto.randomUUID().replaceAll("-", "");
}

export async function readSession() {
  const jar = await cookies();
  return {
    good: jar.get(COOKIE.good)?.value ?? null,
    weak: jar.get(COOKIE.weak)?.value ?? null,
    csrf: jar.get(COOKIE.csrf)?.value ?? null,
  };
}

/**
 * Same-origin check: did this request come from a page on OUR site?
 * Browsers attach an Origin header to POSTs and cross-site fetches; attackers' pages can't fake it.
 */
export function isSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  return origin !== null && host !== null && new URL(origin).host === host;
}
