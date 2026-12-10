import { AttackFlow, CodeLocation, LessonHeader, Rule, Section, TryIt } from "@/app/components/Lesson";
import { SessionDemo } from "./SessionDemo";

export default function SessionsLesson() {
  return (
    <>
      <LessonHeader number={14} title="Sessions & logout" oneLine="A session id is a temporary password. Issue a fresh one on login, and kill it on the server at logout." />

      <AttackFlow
        steps={[
          { icon: "cookie", text: "Malware or a shared computer copies your session id" },
          { icon: "user", text: "You click Log out; the app only deletes the cookie in your browser" },
          { icon: "attacker", text: "The copy still works: the server never forgot the session" },
        ]}
      />

      <Rule>Sessions live on the server. Logout deletes them there. Login always issues a brand-new id. Every session expires.</Rule>

      <SessionDemo />

      <TryIt>
        <ol>
          <li>Log in, broken logout, replay: still logged in.</li>
          <li>Log in, fixed logout, replay: dead.</li>
          <li>Log in twice in a row: the session fingerprint changes each time, and the old one is deleted (session fixation defence).</li>
        </ol>
      </TryIt>

      <Section title="The rules, one line each">
        <ul>
          <li>
            <b>New id on login</b> (and on privilege change, like enabling admin). Otherwise an attacker who planted an id before
            login gets your logged-in session: <i>session fixation</i>.
          </li>
          <li>
            <b>Idle timeout</b> (here 15 min) and <b>absolute timeout</b> (here 12 h). Shorter for money-moving apps.
          </li>
          <li>
            <b>Logout = server-side delete.</b> Offer &quot;log out of all devices&quot;. Revoke all sessions when the password changes.
          </li>
          <li>
            <b>Re-ask for the password (or MFA)</b> before dangerous actions: changing email, withdrawing funds, exporting a key.
          </li>
          <li>
            Show the user their active sessions (device, place, last seen) so they can spot one that isn&apos;t theirs.
          </li>
        </ul>
      </Section>

      <CodeLocation
        files={[
          { path: "app/api/auth/logout-unsafe/route.ts", what: "deletes only the cookie (broken)" },
          { path: "app/api/auth/logout-safe/route.ts", what: "deletes the server session, or all of them (fixed)" },
          { path: "lib/auth-store.ts", what: "createSession, timeouts in readSessionById" },
        ]}
      />
    </>
  );
}
