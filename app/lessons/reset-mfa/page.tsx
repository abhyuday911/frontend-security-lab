import { AttackFlow, CodeLocation, LessonHeader, Rule, Section, TryIt } from "@/app/components/Lesson";
import { ResetDemo } from "./ResetDemo";
import { TotpDemo } from "./TotpDemo";

export default function ResetMfaLesson() {
  return (
    <>
      <LessonHeader number={18} title="Password reset & MFA" oneLine="The reset link is a key to the account. Make it random, short-lived and single-use, then add a second factor." />

      <AttackFlow
        steps={[
          { icon: "mail", text: "Attacker requests a reset for your email" },
          { icon: "number", text: "Reset tokens are a counter, so they guess yours" },
          { icon: "attacker", text: "They set a new password and lock you out" },
        ]}
      />

      <Rule>Reset tokens: 256 random bits, stored hashed, 15-minute expiry, one use, same answer whether the email exists or not.</Rule>

      <ResetDemo />

      <Section title="Second factor: TOTP codes">
        <TotpDemo />
        <p className="muted">
          Use <code>autoComplete=&quot;one-time-code&quot;</code> so phones offer the SMS/app code. Rate-limit code checks: there are
          only a million codes.
        </p>
      </Section>

      <TryIt>
        <ol>
          <li>Request a reset for both emails on each side: only the broken side reveals that nobody@example.com has no account.</li>
          <li>Broken: use the link twice (works twice), then guess the next token (works). Fixed: the second use fails.</li>
          <li>Type the authenticator&apos;s current code into the verify box.</li>
        </ol>
      </TryIt>

      <Section title="MFA, strongest to weakest">
        <ol>
          <li>
            <b>Passkeys / security keys (WebAuthn)</b>: bound to the real domain, so a phishing site can&apos;t use them.
          </li>
          <li>
            <b>Authenticator app codes (TOTP)</b>: good, but a phishing page can ask for the code and use it within 30 seconds.
          </li>
          <li>
            <b>SMS codes</b>: better than nothing; SIM-swap attacks can steal them.
          </li>
        </ol>
        <p className="muted">
          Give backup codes at setup (shown once, stored hashed). Ask for MFA again before withdrawals, email changes and key
          exports.
        </p>
      </Section>

      <CodeLocation
        files={[
          { path: "app/api/reset/route.ts", what: "the broken and fixed reset flows" },
          { path: "lib/totp.ts", what: "RFC 6238 TOTP in ~20 lines" },
          { path: "app/lessons/reset-mfa/TotpDemo.tsx", what: "the authenticator app, in the browser" },
        ]}
      />
    </>
  );
}
