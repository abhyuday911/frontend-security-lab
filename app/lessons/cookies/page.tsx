import { AttackFlow, CodeLocation, LessonHeader, Rule, TryIt } from "@/app/components/Lesson";
import { CookieDemo } from "./CookieDemo";

const FLAGS = [
  { flag: "HttpOnly", does: "JavaScript can't read the cookie (document.cookie won't show it)", without: "An XSS attack copies the login and uses it from anywhere" },
  { flag: "Secure", does: "Only sent over https", without: "Leaks on plain-http Wi-Fi" },
  { flag: "SameSite=Lax", does: "Not sent with POSTs or fetches that OTHER sites trigger", without: "Other sites can make requests as you (CSRF, lesson 4)" },
  { flag: "Path=/ , no Domain", does: "Only this exact host gets it", without: "Domain=.example.com shares it with every subdomain" },
];

export default function CookiesLesson() {
  return (
    <>
      <LessonHeader number={3} title="Cookies: where the login lives" oneLine="Three flags decide whether a login can be stolen or misused." />

      <AttackFlow
        steps={[
          { icon: "lock", text: "You log in; the server gives your browser a session cookie" },
          { icon: "bug", text: "An XSS bug lets an attacker's script run in the page" },
          { icon: "send", text: "Without HttpOnly, the script copies the session and sends it away" },
        ]}
      />

      <Rule>Keep login tokens in HttpOnly + Secure + SameSite cookies, never in localStorage.</Rule>

      <table className="headers">
        <thead>
          <tr>
            <th>Flag</th>
            <th>What it does</th>
            <th>Without it</th>
          </tr>
        </thead>
        <tbody>
          {FLAGS.map((f) => (
            <tr key={f.flag}>
              <td>
                <code>{f.flag}</code>
              </td>
              <td>{f.does}</td>
              <td className="muted">{f.without}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <section className="try-it">
        <h2>Log in, then attack yourself</h2>
        <CookieDemo />
      </section>

      <TryIt>
        <ol>
          <li>Click <b>Log in</b>, then <b>Run the attacker&apos;s script</b>: it gets the localStorage token and the readable cookie.</li>
          <li>
            Open DevTools → Application → Cookies → <code>localhost</code>: compare the <b>HttpOnly</b>, <b>Secure</b> and{" "}
            <b>SameSite</b> columns of the three <code>lab_session*</code> cookies.
          </li>
          <li>
            Note <code>lab_session</code> never shows up in the stolen list, yet the server still receives it (step 3).
          </li>
        </ol>
      </TryIt>

      <section className="try-it">
        <h2>localStorage vs HttpOnly cookie</h2>
        <ul>
          <li>
            <b>localStorage</b>: every script on the page can read it, so one XSS bug steals the token for good.
          </li>
          <li>
            <b>HttpOnly cookie</b>: scripts can&apos;t read it. XSS can still act while you&apos;re on the page, but can&apos;t take the
            login away. That&apos;s why XSS fixes (lesson 1) and CSP (lesson 2) still matter.
          </li>
        </ul>
      </section>

      <CodeLocation
        files={[
          { path: "app/api/session/route.ts", what: "sets the three cookies with different flags" },
          { path: "lib/session.ts", what: "cookie names and the same-origin check" },
          { path: "app/lessons/cookies/CookieDemo.tsx", what: "the login and the 'steal' script" },
        ]}
      />
    </>
  );
}
