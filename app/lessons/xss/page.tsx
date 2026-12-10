import Link from "next/link";
import { AttackFlow, CodeLocation, LessonHeader, Rule, TryIt } from "@/app/components/Lesson";
import { XssDemo } from "./XssDemo";

export default function XssLesson() {
  return (
    <>
      <LessonHeader number={1} title="XSS (cross-site scripting)" oneLine="An attacker gets THEIR JavaScript to run on YOUR site." />

      <AttackFlow
        steps={[
          { icon: "pen", text: "Attacker types HTML into a comment, token name or username" },
          { icon: "page", text: "Your page renders it as HTML instead of text" },
          { icon: "attacker", text: "Their script runs as your site: reads data, clicks Buy, sends cookies away" },
        ]}
      />

      <Rule>Text you didn&apos;t write (users, APIs, the blockchain) goes in as text, never as HTML.</Rule>

      <XssDemo />

      <TryIt>
        <ol>
          <li>
            This page has a CSP, so the broken side&apos;s script is <b>blocked</b>. Open DevTools → Console and read the red
            &quot;Refused to execute inline event handler&quot; line. That&apos;s the seatbelt from lesson 2.
          </li>
          <li>
            Now open the <Link href="/lessons/xss/no-csp">same page with NO CSP</Link>. The broken side runs the attacker&apos;s code.
          </li>
          <li>
            Log in on the <Link href="/lessons/cookies">cookies lesson</Link> first, then come back to the no-CSP page: the attack
            can read <code>lab_session_readable</code> but NOT <code>lab_session</code> (HttpOnly).
          </li>
        </ol>
      </TryIt>

      <section className="try-it">
        <h2>The three layers</h2>
        <ol>
          <li>
            <b>Don&apos;t inject HTML</b> (the fix on the right). Stops the attack at the source.
          </li>
          <li>
            <b>CSP</b> blocks inline scripts if a mistake slips through (lesson 2).
          </li>
          <li>
            <b>HttpOnly cookies</b> mean even running code can&apos;t take the login away (lesson 3).
          </li>
        </ol>
        <p className="muted">
          Other HTML sinks to watch: <code>element.innerHTML = …</code>, <code>document.write</code>, <code>eval</code>,{" "}
          <code>new Function</code>, and links like <code>href=&quot;javascript:…&quot;</code>. React 19 already blocks{" "}
          <code>javascript:</code> in <code>href</code>, but not in <code>window.open(url)</code> or{" "}
          <code>location.href = url</code>, so check links with <code>safeUrl()</code> in <code>lib/safe-url.ts</code>. If you
          truly must render user HTML (a rich-text post), clean it with a sanitizer library like DOMPurify first.
        </p>
      </section>

      <CodeLocation
        files={[
          { path: "app/lessons/xss/XssDemo.tsx", what: "the broken and fixed rendering" },
          { path: "app/lessons/xss/no-csp/page.tsx", what: "the same demo, with CSP switched off in proxy.ts" },
          { path: "lib/safe-url.ts", what: "only http(s) links get through" },
        ]}
      />
    </>
  );
}
