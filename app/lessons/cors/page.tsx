import Link from "next/link";
import { AttackFlow, CodeLocation, LessonHeader, Rule, SideBySide, TryIt } from "@/app/components/Lesson";
import { AttackerLink } from "@/app/components/AttackerLink";

export default function CorsLesson() {
  return (
    <>
      <LessonHeader number={6} title="CORS" oneLine="The server telling the browser which OTHER sites may read its answers." />

      <AttackFlow
        steps={[
          { icon: "attacker", text: "evil.com's script calls your API with fetch(…, { credentials: 'include' })" },
          { icon: "cookie", text: "The browser sends the request (with cookies, if their SameSite allows)" },
          { icon: "ban", text: "The browser only hands the answer to evil.com if your CORS headers say so" },
        ]}
      />

      <Rule>CORS doesn&apos;t protect your site. It protects your users&apos; data from being READ by other sites. Never echo any Origin back with credentials.</Rule>

      <SideBySide
        broken={
          <>
            <p>
              <code>/api/cors/reflect</code> mirrors back whoever asked:
            </p>
            <pre>{`Access-Control-Allow-Origin: <whatever Origin asked>\nAccess-Control-Allow-Credentials: true`}</pre>
            <p className="muted">Any site can now read a logged-in user&apos;s private profile.</p>
          </>
        }
        fixed={
          <>
            <p>
              <code>/api/cors/strict</code> answers only origins on its allowlist:
            </p>
            <pre>{`if (origin === "https://my-app.com")\n  Access-Control-Allow-Origin: https://my-app.com`}</pre>
            <p className="muted">
              Public data can use <code>*</code> (<code>/api/cors/open</code>): browsers never send cookies with <code>*</code>.
            </p>
          </>
        }
      />

      <TryIt>
        <ol>
          <li>
            <Link href="/lessons/cookies">Log in</Link> first.
          </li>
          <li>
            <AttackerLink hash="cors">Open the attacker&apos;s site</AttackerLink> and click its three &quot;read&quot; buttons. Open:
            readable (public). Reflect: your secret profile leaks. Strict: blocked.
          </li>
          <li>
            On the attacker&apos;s page, open DevTools → Console: the strict one shows &quot;blocked by CORS policy&quot;. Network still shows
            the request was sent: CORS stops the <b>reading</b>, not the sending (that&apos;s why lesson 4 still matters).
          </li>
        </ol>
      </TryIt>

      <section className="try-it">
        <h2>The two things people get wrong</h2>
        <ol>
          <li>
            A CORS error in your console is fixed on the <b>server</b> (allow your origin), never by a frontend trick or a
            &quot;CORS proxy&quot;.
          </li>
          <li>
            CORS is not CSRF protection. A form POST or a simple fetch still reaches the server. Only reading the answer is
            blocked.
          </li>
          <li>
            <code>Access-Control-Allow-Origin: *</code> only works for requests WITHOUT cookies. Ask with{" "}
            <code>credentials: &quot;include&quot;</code> and the browser refuses a <code>*</code> answer. That rule is what keeps{" "}
            <code>*</code> safe for public data.
          </li>
        </ol>
      </section>

      <CodeLocation
        files={[
          { path: "app/api/cors/open/route.ts", what: "public data, '*'" },
          { path: "app/api/cors/strict/route.ts", what: "allowlist (fixed)" },
          { path: "app/api/cors/reflect/route.ts", what: "echoes any origin + credentials (broken)" },
          { path: "public/evil.html", what: "the attacker's three fetch() calls" },
        ]}
      />
    </>
  );
}
