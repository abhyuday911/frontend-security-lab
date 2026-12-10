import { Package, Bug, ShieldX, Upload, Bot, ScrollText, Frame } from "lucide-react";
import { CodeLocation, LessonHeader, Rule, Section } from "@/app/components/Lesson";
import { CspReports } from "../csp/CspReports";
import { PollutionDemo } from "./PollutionDemo";
import { TrustedTypesDemo } from "./TrustedTypesDemo";

export default function HardeningLesson() {
  return (
    <>
      <LessonHeader number={20} title="More hardening" oneLine="The smaller doors: polluted prototypes, risky sinks, untrusted iframes, your dependencies, your errors." />

      <Rule>Defence in depth: assume one layer will fail, and make sure the next one holds.</Rule>

      <Section title="Prototype pollution" icon={Bug}>
        <PollutionDemo />
      </Section>

      <Section title="Trusted Types (report-only on this page)" icon={ScrollText}>
        <TrustedTypesDemo />
        <CspReports />
        <p className="muted">
          Roll it out like CSP: report-only first. Even frameworks and libraries trip it, which is exactly what you want to find
          out before enforcing.
        </p>
      </Section>

      <Section title="Sandboxed iframes for untrusted content" icon={Frame}>
        <pre>{`<iframe sandbox srcDoc={userHtml} />               // no scripts, no forms, no top navigation\n<iframe sandbox="allow-scripts" src="https://widgets.example" />  // add back only what's needed`}</pre>
        <p className="muted">
          Never combine <code>allow-scripts</code> and <code>allow-same-origin</code> for content from your own origin: the frame
          could remove its own sandbox. Best of all, serve user content from a separate domain (like <code>usercontent.example</code>).
        </p>
      </Section>

      <Section title="Supply chain: your dependencies are your code" icon={Package}>
        <ul>
          <li>
            Commit the lockfile (<code>bun.lock</code>). Install exactly it in CI (<code>bun install --frozen-lockfile</code>).
          </li>
          <li>
            Bun doesn&apos;t run packages&apos; install scripts unless they&apos;re in <code>trustedDependencies</code> (see{" "}
            <code>package.json</code>). Keep that list short.
          </li>
          <li>
            Run <code>bun audit</code>, review new packages before adding (age, downloads, maintainers), and prefer fewer, well-known
            ones.
          </li>
          <li>Third-party scripts (analytics, chat widgets, tag managers) run with full power on your page: load as few as possible, with SRI (lesson 12).</li>
        </ul>
      </Section>

      <Section title="Errors and logs" icon={ShieldX}>
        <ul>
          <li>Show users a generic message; log the details on the server. Never send stack traces or SQL errors to the browser.</li>
          <li>Never log passwords, tokens, session ids, seed phrases or full card numbers. Scrub them in error trackers (Sentry etc.).</li>
        </ul>
      </Section>

      <Section title="File uploads" icon={Upload}>
        <ul>
          <li>Check the type from the file&apos;s content, not its name. Limit size. Rename files; never use the user&apos;s filename on disk.</li>
          <li>
            Serve uploads from a separate domain or bucket with <code>Content-Disposition: attachment</code> and{" "}
            <code>X-Content-Type-Options: nosniff</code>, so an uploaded HTML or SVG can&apos;t run as your site.
          </li>
        </ul>
      </Section>

      <Section title="Bots and abuse" icon={Bot}>
        <ul>
          <li>Rate-limit logins, sign-ups, password resets, OTP checks and any expensive endpoint (lesson 13).</li>
          <li>Add a CAPTCHA (e.g. Cloudflare Turnstile) when traffic looks automated.</li>
          <li>
            Publish <code>/.well-known/security.txt</code> so researchers know where to report bugs. This lab has one.
          </li>
        </ul>
      </Section>

      <CodeLocation
        files={[
          { path: "app/lessons/hardening/PollutionDemo.tsx", what: "naive vs safe merge" },
          { path: "proxy.ts", what: "Trusted Types report-only header for this page" },
          { path: "public/.well-known/security.txt", what: "where to report vulnerabilities" },
        ]}
      />
    </>
  );
}
