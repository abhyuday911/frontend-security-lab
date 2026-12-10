import Link from "next/link";
import { Suspense } from "react";
import { AttackFlow, CodeLocation, LessonHeader, Rule, SideBySide, TryIt } from "@/app/components/Lesson";
import { AttackerLink } from "@/app/components/AttackerLink";
import { readSession } from "@/lib/session";
import { transferWithServerAction } from "./actions";
import { Balance } from "./Balance";

export default function CsrfLesson({ searchParams }: PageProps<"/lessons/csrf">) {
  return (
    <>
      <LessonHeader number={4} title="CSRF (cross-site request forgery)" oneLine="You visit another site, and it quietly sends requests to YOUR app as you." />

      <AttackFlow
        steps={[
          { icon: "lock", text: "You're logged in to your app (cookie in the browser)" },
          { icon: "attacker", text: "You open evil.com; it has a hidden form that posts to your app" },
          { icon: "money", text: "The browser attaches your cookie; the app thinks it's you" },
        ]}
      />

      <Rule>Changing data needs more than a cookie: SameSite=Lax + a CSRF token (or an Origin check). Never change data on GET.</Rule>

      <Suspense>
        <ResultBanner searchParams={searchParams} />
      </Suspense>

      <Balance />

      <Suspense fallback={<p className="muted">Loading forms…</p>}>
        <TransferForms />
      </Suspense>

      <TryIt>
        <ol>
          <li>
            <Link href="/lessons/cookies">Log in</Link> first (the cookies lesson), then come back.
          </li>
          <li>Send money with each form here: all three work, because they come from your own page.</li>
          <li>
            Now <AttackerLink hash="csrf">open the attacker&apos;s site</AttackerLink> and click its two &quot;prize&quot; buttons. The
            unsafe one drains your balance; the safe one is blocked. Watch the balance above.
          </li>
        </ol>
      </TryIt>

      <CodeLocation
        files={[
          { path: "app/api/csrf/transfer-unsafe/route.ts", what: "trusts the cookie alone (broken)" },
          { path: "app/api/csrf/transfer-safe/route.ts", what: "Origin check + Lax cookie + CSRF token (fixed)" },
          { path: "app/lessons/csrf/actions.ts", what: "the Server Action version (Next checks the Origin for you)" },
          { path: "public/evil.html", what: "the attacker's hidden forms" },
        ]}
      />
    </>
  );
}

async function ResultBanner({ searchParams }: { searchParams: PageProps<"/lessons/csrf">["searchParams"] }) {
  const { result } = await searchParams;
  return typeof result === "string" ? <p className="rule">{result}</p> : null;
}

async function TransferForms() {
  // The CSRF token comes from an HttpOnly cookie and is rendered into OUR form on the server.
  // The attacker's page can't read it, so it can't include it.
  const { csrf } = await readSession();

  return (
    <SideBySide
      broken={
        <>
          <p>Posts to an endpoint that trusts the cookie alone:</p>
          <form method="POST" action="/api/csrf/transfer-unsafe">
            <input type="hidden" name="to" value="a friend" />
            <div className="row">
              <input type="number" name="amount" defaultValue={10} />
              <button className="btn btn-red">Send (unsafe)</button>
            </div>
          </form>
          <pre>{`if (cookie exists) transfer()  // that's it`}</pre>
        </>
      }
      fixed={
        <>
          <p>Posts with a CSRF token to an endpoint with three locks:</p>
          <form method="POST" action="/api/csrf/transfer-safe">
            <input type="hidden" name="to" value="a friend" />
            <input type="hidden" name="csrf" value={csrf ?? ""} />
            <div className="row">
              <input type="number" name="amount" defaultValue={10} />
              <button className="btn btn-green">Send (safe)</button>
            </div>
          </form>
          <pre>{`Origin is ours ✓  Lax cookie ✓  CSRF token ✓`}</pre>

          <p>Or the Next.js way, a Server Action:</p>
          <form action={transferWithServerAction}>
            <input type="hidden" name="to" value="a friend" />
            <div className="row">
              <input type="number" name="amount" defaultValue={10} />
              <button className="btn btn-green">Send (server action)</button>
            </div>
          </form>
        </>
      }
    />
  );
}
