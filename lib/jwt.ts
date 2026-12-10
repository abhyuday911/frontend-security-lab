/**
 * A tiny HS256 JWT, written out so you can see there's no magic:
 *
 *   base64url(header) . base64url(payload) . base64url(HMAC-SHA256(header.payload, SECRET))
 *
 * The first two parts are just encoded JSON: ANYONE can read them. Only the signature proves
 * the server wrote them. In a real app use a maintained library (jose) instead of this file.
 */
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import "server-only";

// A random secret per server start. Real apps load a long secret from the environment.
const globalStore = globalThis as { __labJwtSecret?: Buffer };
const SECRET = (globalStore.__labJwtSecret ??= randomBytes(32));

const b64url = (input: string | Buffer) => Buffer.from(input).toString("base64url");
const fromB64url = (input: string) => Buffer.from(input, "base64url").toString("utf8");

export type Claims = { sub: string; role: string; exp: number };

export function signJwt(claims: Claims) {
  const head = b64url(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const body = b64url(JSON.stringify(claims));
  const signature = createHmac("sha256", SECRET).update(`${head}.${body}`).digest("base64url");
  return `${head}.${body}.${signature}`;
}

/** ❌ What broken servers do: decode and believe. No signature check at all. */
export function decodeOnly(token: string): Claims | null {
  try {
    return JSON.parse(fromB64url(token.split(".")[1])) as Claims;
  } catch {
    return null;
  }
}

/** ✅ Verify: right algorithm, valid signature, not expired. Anything else → null. */
export function verifyJwt(token: string): { claims: Claims } | { error: string } {
  const parts = token.split(".");
  if (parts.length !== 3) return { error: "not a JWT" };
  const [head, body, signature] = parts;

  // Never let the token choose its own algorithm. "alg": "none" means "no signature, trust me".
  let header: { alg?: string };
  try {
    header = JSON.parse(fromB64url(head));
  } catch {
    return { error: "unreadable header" };
  }
  if (header.alg !== "HS256") return { error: `rejected alg "${header.alg}" (only HS256 allowed)` };

  const expected = createHmac("sha256", SECRET).update(`${head}.${body}`).digest();
  const actual = Buffer.from(signature, "base64url");
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return { error: "bad signature: the token was changed" };

  const claims = JSON.parse(fromB64url(body)) as Claims;
  if (Date.now() / 1000 > claims.exp) return { error: "expired" };
  return { claims };
}
