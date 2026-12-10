/** Small helpers for API routes. */
import { cookies } from "next/headers";

export const AUTH_COOKIE = "lab_auth";

/** The client's IP for rate limiting. Behind a proxy/CDN, trust only the header YOUR proxy sets. */
export function clientIp(request: Request) {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
}

export async function readJson(request: Request): Promise<unknown> {
  return request.json().catch(() => null);
}

export async function setAuthCookie(sessionId: string) {
  (await cookies()).set(AUTH_COOKIE, sessionId, { httpOnly: true, secure: true, sameSite: "lax", path: "/" });
}

export async function readAuthCookie() {
  return (await cookies()).get(AUTH_COOKIE)?.value ?? null;
}

export async function clearAuthCookie() {
  (await cookies()).delete(AUTH_COOKIE);
}
