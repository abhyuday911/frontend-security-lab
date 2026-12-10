# Frontend Security Lab

Break it, then fix it. Twenty lessons, each showing an attack, the broken code and the fixed code side by side, in a real Next.js 16.5 app. Styled on the Blink brand kit (IBM Plex, greyscale, mint = fixed, coral = broken, lime = live).

Visual explainer: https://claude.ai/artifact/W5FH46b12V2wtveDugjkKX

## Run it

```bash
bun install
bun run build && bun run start -- -p 3456   # production mode: the CSP is strictest here
# or, while editing:
bun run dev -- -p 3456
```

Open **http://localhost:3456**. Use `localhost`, not `127.0.0.1`: the lab uses `127.0.0.1` as the pretend attacker site.

## The one trick that makes it work

```
http://localhost:3456   → "your app"        (has every protection)
http://127.0.0.1:3456   → "the attacker"    (same server, but the browser sees a DIFFERENT site)
```

So CSRF forms, iframes, cross-site fetches, `postMessage` and `window.opener` from the attacker page are real cross-site attacks.

## The lessons

| # | Lesson | The rule | Broken vs fixed lives in |
|---|---|---|---|
| 1 | XSS | Untrusted text goes in as text, never HTML | `app/lessons/xss/XssDemo.tsx` |
| 2 | CSP | A per-request nonce; no `'unsafe-inline'`; report-only first | `proxy.ts`, `app/lessons/csp/` |
| 3 | Cookies | HttpOnly + Secure + SameSite, never localStorage | `app/api/session/route.ts` |
| 4 | CSRF | SameSite=Lax + CSRF token / Origin check | `app/api/csrf/*`, `app/lessons/csrf/actions.ts` |
| 5 | Clickjacking | `frame-ancestors 'none'` + `X-Frame-Options: DENY` | `proxy.ts` |
| 6 | CORS | Allowlist origins; never echo Origin with credentials | `app/api/cors/*` |
| 7 | Secrets | `NEXT_PUBLIC_` is public; `server-only` guards secrets | `lib/secrets.server.ts` |
| 8 | Headers | HSTS, nosniff, Referrer-Policy, Permissions-Policy, COOP | `proxy.ts` |
| 9 | postMessage | Check `event.origin`; name the target origin | `app/lessons/postmessage/` |
| 10 | Caching | Personal or Set-Cookie responses → `no-store` | `app/api/cache/*` |
| 11 | Links | `rel="noopener noreferrer"` + COOP | `app/lessons/links/` |
| 12 | SRI | `integrity="sha384-…"` on scripts from other servers | `app/lessons/sri/page.tsx` |
| 13 | Login & passwords | scrypt, rate limit, one generic error, new session | `app/api/auth/login-*`, `lib/auth-store.ts` |
| 14 | Sessions & logout | New id on login; logout deletes server-side; timeouts | `app/api/auth/logout-*` |
| 15 | Tokens & JWT | Verify with a fixed alg; decoding isn't verifying | `lib/jwt.ts`, `app/api/jwt/route.ts` |
| 16 | OAuth & redirects | Same-site `?next=` only; state + PKCE | `app/api/redirect/route.ts`, `app/lessons/oauth/` |
| 17 | Wallet sign-in | Domain + one-time nonce + expiry; never a seed phrase | `app/api/wallet/route.ts` |
| 18 | Password reset & MFA | Random, hashed, 15-min, single-use links; TOTP / passkeys | `app/api/reset/route.ts`, `lib/totp.ts` |
| 19 | Input validation | zod at every server boundary; client checks are UX | `app/api/validate/route.ts` |
| 20 | More hardening | Prototype pollution, Trusted Types, sandboxed iframes, supply chain | `app/lessons/hardening/` |

## Where to start reading

1. `proxy.ts`: every security header in one file, with a table of which lesson turns which protection off.
2. `app/components/Lesson.tsx`: the shape every lesson page follows.
3. Any lesson folder: the page explains; the `*Demo.tsx` file holds the broken and fixed code; the API routes it calls are named `*-unsafe` / `*-safe` (or take `?mode=`).

## Read this before reusing any code

The broken examples are broken **on purpose**. Copy only the fixed side. `public/evil.html` is a teaching page that attacks this lab only. The in-memory auth store, JWT and TOTP code are written out to be read; in a real app use a maintained library (Auth.js / Better Auth, `jose`, `otplib`) and a real database.
