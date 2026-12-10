import { AttackFlow, CodeLocation, LessonHeader, Rule, Section, TryIt } from "@/app/components/Lesson";
import { LoginDemo } from "./LoginDemo";

export default function LoginLesson() {
  return (
    <>
      <LessonHeader number={13} title="Login & passwords" oneLine="Most account takeovers start at the login form: guessing, leaking, or learning who has an account." />

      <AttackFlow
        steps={[
          { icon: "list", text: "Attacker has a list of leaked emails and common passwords" },
          { icon: "search", text: "Different error messages tell them which emails have accounts" },
          { icon: "key", text: "No rate limit: a script tries thousands of passwords per minute" },
        ]}
      />

      <Rule>Hash passwords on the server (scrypt/argon2/bcrypt), rate-limit attempts, and answer every failure with the same message.</Rule>

      <LoginDemo />

      <TryIt>
        <ol>
          <li>Click <b>Probe unknown email</b> on both sides: the broken one admits the account doesn&apos;t exist.</li>
          <li>Click <b>Brute force</b> twice on the fixed side: after 5 failures it answers 429 and makes you wait.</li>
          <li>
            Log in on the fixed side with <code>correct-horse-battery-staple</code>. Then check DevTools → Application → Cookies:{" "}
            <code>lab_auth</code> is HttpOnly. Lesson 14 uses that session.
          </li>
        </ol>
      </TryIt>

      <Section title="The frontend's part">
        <ul>
          <li>
            <b>Never hash or check passwords in the browser.</b> Whatever the browser sends IS the password. Send it over HTTPS,
            check it on the server.
          </li>
          <li>
            <code>autoComplete=&quot;username&quot;</code>, <code>&quot;current-password&quot;</code>, <code>&quot;new-password&quot;</code>,{" "}
            <code>&quot;one-time-code&quot;</code>: password managers fill the right field, which beats people reusing passwords.
          </li>
          <li>Don&apos;t block paste, and don&apos;t cap length at 16. Long, pasted passwords are the strong ones.</li>
          <li>
            A show/hide toggle is fine. Never log the password, put it in a URL, or keep it in state longer than the submit.
          </li>
          <li>
            Bots: add a CAPTCHA (e.g. Cloudflare Turnstile) after a few failures. Best of all: <b>passkeys</b> (WebAuthn), which
            can&apos;t be phished or reused.
          </li>
        </ul>
      </Section>

      <CodeLocation
        files={[
          { path: "app/api/auth/login-unsafe/route.ts", what: "plain text, chatty errors, no limit (broken)" },
          { path: "app/api/auth/login-safe/route.ts", what: "validation, rate limit, generic error, new session (fixed)" },
          { path: "lib/auth-store.ts", what: "scrypt hashing, timingSafeEqual, the rate limiter" },
        ]}
      />
    </>
  );
}
