import Link from "next/link";
import { Suspense } from "react";
import { AttackFlow, CodeLocation, LessonHeader, Rule, SideBySide, TryIt } from "@/app/components/Lesson";
import { CspDemos } from "./CspDemos";
import { CspReports } from "./CspReports";
import { PolicyTable } from "./PolicyTable";

export default function CspLesson() {
  return (
    <>
      <LessonHeader number={2} title="CSP (Content-Security-Policy)" oneLine="A guest list sent with the page. The browser blocks every script, frame or connection not on it." />

      <AttackFlow
        steps={[
          { icon: "page", text: "Server sends the page + a Content-Security-Policy header" },
          { icon: "list", text: "Browser reads the guest list before running anything" },
          { icon: "ban", text: "Injected script isn't on the list → blocked, and reported" },
        ]}
      />

      <Rule>CSP doesn&apos;t fix XSS. It&apos;s the seatbelt that limits the damage when an XSS bug slips through.</Rule>

      <SideBySide
        broken={
          <>
            <p>
              <b>No CSP</b>, or a CSP with <code>&apos;unsafe-inline&apos;</code> in <code>script-src</code>: any script that gets
              into the page runs.
            </p>
            <pre>{`script-src 'self' 'unsafe-inline' 'unsafe-eval'`}</pre>
            <p className="muted">
              <code>&apos;unsafe-inline&apos;</code> lets any inline script run, which is exactly what XSS injects. That cancels most of
              the point.
            </p>
          </>
        }
        fixed={
          <>
            <p>
              <b>Nonce-based CSP</b>: <code>proxy.ts</code> makes a random nonce for each request. Next.js stamps it on its own
              scripts. Injected scripts don&apos;t have it.
            </p>
            <pre>{`script-src 'self' 'nonce-R4nd0m' 'strict-dynamic'`}</pre>
            <p className="muted">
              <code>&apos;strict-dynamic&apos;</code>: scripts that carry the nonce may load more scripts (Next&apos;s chunks). Nothing else
              gets in.
            </p>
          </>
        }
      />

      <section className="try-it">
        <h2>This page&apos;s real policy, rule by rule</h2>
        <Suspense fallback={<p className="muted">Reading the header…</p>}>
          <PolicyTable />
        </Suspense>
      </section>

      <section className="try-it">
        <h2>Attack this page</h2>
        <CspDemos />
      </section>

      <section className="try-it">
        <h2>Reports the browser sent</h2>
        <CspReports />
      </section>

      <TryIt>
        <ol>
          <li>Click the three attacks: all three should be BLOCKED, and reports appear in the list.</li>
          <li>
            Open the <Link href="/lessons/csp/report-only">report-only version</Link>: the attacks RUN, but are still reported.
            That&apos;s how you roll out a CSP without breaking your site.
          </li>
          <li>
            DevTools → Network → click this page → Response Headers → find <code>content-security-policy</code>. Reload: the
            nonce changes every time.
          </li>
        </ol>
      </TryIt>

      <section className="try-it">
        <h2>Rolling out a CSP on a real app</h2>
        <ol>
          <li>
            Send it as <code>Content-Security-Policy-Report-Only</code>. Nothing breaks.
          </li>
          <li>Read the reports for a few days. Add the sources you really use (API host, WebSocket host, image CDN, chart iframe).</li>
          <li>
            Switch to <code>Content-Security-Policy</code>.
          </li>
          <li>
            Nonce vs static: a nonce needs every page rendered per request (see <code>app/layout.tsx</code>). If you want static
            pages, Next.js has experimental <b>SRI</b> (lesson 12): hashes of each script instead of a nonce.
          </li>
        </ol>
      </section>

      <CodeLocation
        files={[
          { path: "proxy.ts", what: "builds the policy and the nonce, and sets every header" },
          { path: "app/layout.tsx", what: "renders every page per request so the nonce reaches every script" },
          { path: "app/api/csp-report/route.ts", what: "receives the browser's violation reports" },
          { path: "app/lessons/csp/CspDemos.tsx", what: "the three attacks" },
        ]}
      />
    </>
  );
}
