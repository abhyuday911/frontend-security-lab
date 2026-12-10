/**
 * The pretend auth backend for lessons 13–18: users, sessions, rate limits, reset tokens, wallet nonces.
 * Lives in server memory (on globalThis, so pages and API routes share one copy). Real apps use a database
 * and, ideally, a well-tested auth library (Auth.js, Better Auth, Lucia's guides). The point here is to SEE the rules.
 */
import { createHash, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

export const DEMO_EMAIL = "noob@example.com";
export const DEMO_PASSWORD = "correct-horse-battery-staple";

// ✅ Passwords are stored as salt + scrypt hash, never as text. scrypt is deliberately slow,
// so a stolen database takes years to crack instead of seconds.
export function hashPassword(password: string) {
  const salt = randomBytes(16);
  const hash = scryptSync(password, salt, 32);
  return `${salt.toString("hex")}:${hash.toString("hex")}`;
}

export function checkPassword(password: string, stored: string) {
  const [saltHex, hashHex] = stored.split(":");
  const expected = Buffer.from(hashHex, "hex");
  const actual = scryptSync(password, Buffer.from(saltHex, "hex"), 32);
  // timingSafeEqual takes the same time whether the first or the last byte differs,
  // so an attacker can't guess the hash byte by byte by timing responses.
  return timingSafeEqual(actual, expected);
}

// Used when the email doesn't exist, so a wrong email takes as long as a wrong password.
const DUMMY_HASH = hashPassword("not-a-real-password");

export const SESSION_IDLE_MS = 15 * 60 * 1000; // log out after 15 minutes of no activity
export const SESSION_MAX_MS = 12 * 60 * 60 * 1000; // and after 12 hours no matter what

type Session = { email: string; createdAt: number; lastSeenAt: number };

function createAuthStore() {
  return {
    // ✅ the safe table: hashed passwords
    users: new Map([[DEMO_EMAIL, { email: DEMO_EMAIL, passwordHash: hashPassword(DEMO_PASSWORD), mfaEnabled: true }]]),
    // ❌ the unsafe table, for the broken demos: the password in plain text
    plainTextUsers: new Map([[DEMO_EMAIL, DEMO_PASSWORD]]),
    sessions: new Map<string, Session>(),
    // Pretend malware copied the session id the moment you logged in (lesson 14).
    stolenSessionId: null as string | null,
    loginAttempts: new Map<string, number[]>(), // key → timestamps of recent failures
    resetTokens: new Map<string, { email: string; expiresAt: number; used: boolean }>(), // sha256(token) → info
    unsafeResetCounter: 1000,
    unsafeResetTokens: new Map<string, string>(), // token (plain!) → email
    walletNonces: new Map<string, { expiresAt: number; used: boolean }>(),
    usedStaticSignatures: 0,
  };
}

const globalStore = globalThis as { __labAuth?: ReturnType<typeof createAuthStore> };
export const auth = (globalStore.__labAuth ??= createAuthStore());

export function verifyLogin(email: string, password: string) {
  const user = auth.users.get(email);
  // Always run the slow hash, even for unknown emails: same time, same answer, nothing to learn.
  const ok = checkPassword(password, user?.passwordHash ?? DUMMY_HASH);
  return ok && user ? user : null;
}

/** Sliding-window rate limit: at most `max` failures per `windowMs` for a key (email + IP). */
export function rateLimit(key: string, max = 5, windowMs = 60_000) {
  const now = Date.now();
  const recent = (auth.loginAttempts.get(key) ?? []).filter((t) => now - t < windowMs);
  auth.loginAttempts.set(key, recent);
  const blocked = recent.length >= max;
  const retryAfterSeconds = blocked ? Math.ceil((windowMs - (now - recent[0])) / 1000) : 0;
  return { blocked, retryAfterSeconds, recordFailure: () => recent.push(now) };
}

export function newSessionId() {
  return randomBytes(32).toString("base64url"); // 256 bits: impossible to guess
}

export function createSession(email: string) {
  const id = newSessionId();
  const now = Date.now();
  auth.sessions.set(id, { email, createdAt: now, lastSeenAt: now });
  auth.stolenSessionId = id; // the "malware" grabs it (lesson 14)
  return id;
}

/** Returns the session if it exists and hasn't hit the idle or absolute timeout. Touches lastSeenAt. */
export function readSessionById(id: string | undefined | null) {
  if (!id) return null;
  const session = auth.sessions.get(id);
  if (!session) return null;
  const now = Date.now();
  if (now - session.lastSeenAt > SESSION_IDLE_MS || now - session.createdAt > SESSION_MAX_MS) {
    auth.sessions.delete(id);
    return null;
  }
  session.lastSeenAt = now;
  return session;
}

export function sha256(text: string) {
  return createHash("sha256").update(text).digest("hex");
}

/** A short fingerprint of a secret, safe to show on screen (the real id never leaves the cookie). */
export function fingerprint(secret: string | null | undefined) {
  return secret ? `#${sha256(secret).slice(0, 8)}` : "none";
}
