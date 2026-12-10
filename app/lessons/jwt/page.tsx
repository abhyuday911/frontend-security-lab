import { AttackFlow, CodeLocation, LessonHeader, Rule, Section, TryIt } from "@/app/components/Lesson";
import { JwtDemo } from "./JwtDemo";

export default function JwtLesson() {
  return (
    <>
      <LessonHeader number={15} title="Tokens & JWT" oneLine="A JWT is a signed note. Anyone can read it; only the signature check makes it trustworthy." />

      <AttackFlow
        steps={[
          { icon: "ticket", text: "Server gives you a token: { sub: you, role: user }" },
          { icon: "pen", text: "You edit the middle part to role: admin (it's only base64)" },
          { icon: "attacker", text: "A server that decodes without verifying lets you in as admin" },
        ]}
      />

      <Rule>Verify the signature with a fixed algorithm on every request. Decoding is not verifying. Never put secrets in a JWT.</Rule>

      <JwtDemo />

      <TryIt>
        <ol>
          <li>Get a token and look at the payload: it&apos;s plain JSON, readable by anyone. Never put secrets or personal data in it.</li>
          <li>Tamper (role → admin) and send: the broken server says &quot;Welcome, ADMIN&quot;. The fixed one: bad signature.</li>
          <li>
            Get a fresh token, try <b>alg → none</b>: the fixed server refuses any algorithm but HS256.
          </li>
        </ol>
      </TryIt>

      <Section title="JWT or session cookie?">
        <ul>
          <li>
            <b>For a normal web app, a session cookie (lessons 3, 14) is simpler and safer.</b> You can revoke it instantly by
            deleting it on the server.
          </li>
          <li>
            A JWT can&apos;t be &quot;un-issued&quot;: it&apos;s valid until it expires. Keep them short-lived (5–15 min) with a refresh token, and
            keep a deny-list for logout.
          </li>
          <li>
            If you use JWTs in the browser: store them in an <b>HttpOnly cookie</b>, not localStorage (lesson 3).
          </li>
          <li>
            Check <code>exp</code>, and also <code>iss</code> (who issued it) and <code>aud</code> (who it&apos;s for), so a token for another
            app or service isn&apos;t accepted by yours. Use a library like <code>jose</code>, don&apos;t hand-roll it.
          </li>
        </ul>
      </Section>

      <CodeLocation
        files={[
          { path: "lib/jwt.ts", what: "sign, decodeOnly (broken) and verifyJwt (fixed), in ~40 lines" },
          { path: "app/api/jwt/route.ts", what: "issues a token and checks it both ways" },
          { path: "app/lessons/jwt/JwtDemo.tsx", what: "the two attacks" },
        ]}
      />
    </>
  );
}
