import { CodeLocation, LessonHeader, Rule, TryIt } from "@/app/components/Lesson";
import { HeaderCheck } from "./HeaderCheck";

export default function HeadersLesson() {
  return (
    <>
      <LessonHeader number={8} title="Security headers" oneLine="One line each, set once on the server, and each one closes a door." />

      <Rule>Set them in one place for every page (here: proxy.ts). Check them with DevTools or securityheaders.com.</Rule>

      <section className="try-it">
        <h2>Live check of this page</h2>
        <HeaderCheck />
      </section>

      <TryIt>
        <ol>
          <li>
            DevTools → Network → reload → click the page request → <b>Response Headers</b>. Match each row above.
          </li>
          <li>
            Open <code>proxy.ts</code>: each header has a one-line comment saying why it&apos;s there.
          </li>
          <li>
            On a real site, paste its URL into <code>securityheaders.com</code> to grade it.
          </li>
        </ol>
      </TryIt>

      <CodeLocation
        files={[
          { path: "proxy.ts", what: "sets all of them" },
          { path: "next.config.ts", what: "poweredByHeader: false removes X-Powered-By" },
        ]}
      />
    </>
  );
}
