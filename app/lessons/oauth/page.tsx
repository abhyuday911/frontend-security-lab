import { Suspense } from "react";
import { AttackFlow, CodeLocation, LessonHeader, Rule, Section, SideBySide, TryIt } from "@/app/components/Lesson";
import { PkceDemo } from "./PkceDemo";
import { RedirectLinks } from "./RedirectLinks";

export default function OAuthLesson({ searchParams }: PageProps<"/lessons/oauth">) {
  return (
    <>
      <LessonHeader number={16} title="OAuth & redirects" oneLine="'Log in with Google' is a chain of redirects. Every hop needs a check." />

      <Suspense>
        <BlockedBanner searchParams={searchParams} />
      </Suspense>

      <AttackFlow
        steps={[
          { icon: "mail", text: "Phishing email links to my-app.com/login?next=evil.com" },
          { icon: "globe", text: "The real login works, then redirects to whatever ?next= says" },
          { icon: "attacker", text: "Victim lands on a perfect fake page, still trusting the URL they clicked" },
        ]}
      />

      <Rule>Redirect only to paths you own (or an exact allowlist). In OAuth, always send state and PKCE, and register exact redirect URIs.</Rule>

      <SideBySide
        broken={
          <>
            <pre>{`redirect(searchParams.next)  // anywhere`}</pre>
            <RedirectLinks mode="unsafe" />
          </>
        }
        fixed={
          <>
            <pre>{`next.startsWith("/") && !next.startsWith("//")\n  ? redirect(next) : redirect("/")`}</pre>
            <RedirectLinks mode="safe" />
          </>
        }
      />

      <Section title="The OAuth code flow, and what protects each step">
        <ol>
          <li>
            App makes a random <code>state</code> and a PKCE <code>code_verifier</code>, then sends you to the provider with{" "}
            <code>state</code> + <code>code_challenge</code>.
          </li>
          <li>You log in at the provider (Google, X, …). Your password never touches the app.</li>
          <li>
            Provider redirects to the app&apos;s <b>registered, exact</b> <code>redirect_uri</code> with <code>?code=…&amp;state=…</code>.
          </li>
          <li>
            App checks <code>state</code> matches (stops forged logins), then swaps <code>code</code> + <code>code_verifier</code> for tokens{" "}
            <b>on the server</b> (stops stolen codes).
          </li>
          <li>App creates its own session cookie (lesson 14). Provider tokens stay on the server.</li>
        </ol>
        <p className="muted">
          In practice: use a library (Auth.js / Better Auth) that does all of this, and never put a client secret in frontend code
          (lesson 7).
        </p>
      </Section>

      <Section title="Try PKCE yourself">
        <PkceDemo />
      </Section>

      <TryIt>
        <ol>
          <li>Click the broken &quot;attacker link&quot;: you start on localhost and end up on the attacker&apos;s fake page.</li>
          <li>Click the fixed one: you stay on this site, with a &quot;blocked&quot; notice.</li>
          <li>Try the sneaky forms on the fixed side too: <code>//127.0.0.1</code> and <code>/\127.0.0.1</code>.</li>
        </ol>
      </TryIt>

      <CodeLocation
        files={[
          { path: "app/api/redirect/route.ts", what: "the open redirect and the safe version" },
          { path: "app/lessons/oauth/PkceDemo.tsx", what: "state, verifier and challenge with Web Crypto" },
        ]}
      />
    </>
  );
}

async function BlockedBanner({ searchParams }: { searchParams: PageProps<"/lessons/oauth">["searchParams"] }) {
  const { blocked } = await searchParams;
  return blocked ? <p className="rule">Blocked: that redirect target isn&apos;t a path on this site, so you were kept here.</p> : null;
}
