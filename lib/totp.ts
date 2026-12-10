/**
 * TOTP (the 6-digit codes in Google Authenticator), RFC 6238, server side:
 *   code = last 6 digits of HMAC-SHA1(secret, floor(now / 30s)), using "dynamic truncation".
 * The same math runs in the browser (TotpDemo.tsx) to play the authenticator app.
 */
import { createHmac, randomBytes } from "node:crypto";
import "server-only";

const globalStore = globalThis as { __labTotpSecret?: Buffer };
export const TOTP_SECRET = (globalStore.__labTotpSecret ??= randomBytes(20)); // shown once as a QR code at setup

export function totpAt(timeStepCounter: number) {
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(timeStepCounter));
  const hmac = createHmac("sha1", TOTP_SECRET).update(counter).digest();
  const offset = hmac[hmac.length - 1] & 0x0f;
  const binary = (hmac.readUInt32BE(offset) & 0x7fffffff) % 1_000_000;
  return binary.toString().padStart(6, "0");
}

/** Accepts the current code and the ones just before/after, to allow a little clock drift. */
export function verifyTotp(code: string) {
  const step = Math.floor(Date.now() / 30_000);
  return [step - 1, step, step + 1].some((s) => totpAt(s) === code);
}
