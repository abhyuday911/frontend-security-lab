import Link from "next/link";
import { AttackFlow, CodeLocation, LessonHeader, Rule, SideBySide, TryIt } from "@/app/components/Lesson";
import { AttackerLink } from "@/app/components/AttackerLink";
import { DeleteButton } from "./DeleteButton";

export default function ClickjackingLesson() {
  return (
    <>
      <LessonHeader number={5} title="Clickjacking" oneLine="Your page loaded invisibly under a fake button, so the victim clicks YOUR button by mistake." />

      <AttackFlow
        steps={[
          { icon: "attacker", text: "evil.com loads your page in an invisible <iframe>" },
          { icon: "gift", text: "It puts a 'Claim prize' button exactly over your 'Delete account'" },
          { icon: "click", text: "Victim clicks the prize; the click lands on your real button" },
        ]}
      />

      <Rule>Tell the browser who may frame your pages: frame-ancestors &apos;none&apos; (plus X-Frame-Options: DENY for old browsers).</Rule>

      <SideBySide
        broken={
          <>
            <p>
              <Link href="/lessons/clickjacking/frameable">This page&apos;s frameable twin</Link> sends no frame protection:
            </p>
            <pre>{`(no frame-ancestors, no X-Frame-Options)`}</pre>
            <p className="muted">Any site can embed it, make it invisible and line up a fake button.</p>
          </>
        }
        fixed={
          <>
            <p>This page is sent with:</p>
            <pre>{`Content-Security-Policy: frame-ancestors 'none'\nX-Frame-Options: DENY`}</pre>
            <p className="muted">The browser refuses to show it inside any frame, on any site.</p>
          </>
        }
      />

      <section className="try-it">
        <h2>The button the attacker wants you to click</h2>
        <DeleteButton />
      </section>

      <TryIt>
        <ol>
          <li>
            <AttackerLink hash="clickjacking">Open the attacker&apos;s site</AttackerLink>. It tries to frame this page (blocked, empty
            box) and the frameable twin (shown).
          </li>
          <li>Over the frameable one it draws a fake &quot;Claim your prize&quot; button. Click it, then watch the counter here go up.</li>
          <li>Use its slider to fade the frame in and out and see the trick.</li>
        </ol>
      </TryIt>

      <CodeLocation
        files={[
          { path: "proxy.ts", what: "frame-ancestors in the CSP + X-Frame-Options, off only for /lessons/clickjacking/frameable" },
          { path: "public/evil.html", what: "the attacker's frames and fake button" },
        ]}
      />
    </>
  );
}
