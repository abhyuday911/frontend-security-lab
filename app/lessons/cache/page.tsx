import { AttackFlow, CodeLocation, LessonHeader, Rule, TryIt } from "@/app/components/Lesson";
import { CacheHeaders } from "./CacheHeaders";

const RULES = [
  { response: "The same for everyone (a logo, a public price list, a logged-out landing page)", header: "public, max-age=…" },
  { response: "Depends on who's asking (profile, balances, anything after login)", header: "private, no-store" },
  { response: "Sets or clears a cookie (Set-Cookie: login, logout)", header: "no-store, always" },
];

export default function CacheLesson() {
  return (
    <>
      <LessonHeader number={10} title="Caching personal data" oneLine="A shared cache stores one person's page and replays it to everyone behind it." />

      <AttackFlow
        steps={[
          { icon: "user", text: "User A gets their personal page, marked 'public, cache 1 day'" },
          { icon: "server", text: "The office proxy (a shared cache) stores it" },
          { icon: "users", text: "Users B, C, D get User A's page, or A's logout cookie" },
        ]}
      />

      <Rule>Cache by response, not by page. Personal or Set-Cookie → no-store. Same for everyone → public.</Rule>

      <CacheHeaders />

      <table className="headers">
        <thead>
          <tr>
            <th>If the response is…</th>
            <th>Cache-Control</th>
          </tr>
        </thead>
        <tbody>
          {RULES.map((r) => (
            <tr key={r.header}>
              <td>{r.response}</td>
              <td>
                <code>{r.header}</code>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <TryIt>
        <ol>
          <li>DevTools → Network → click each api/cache request → compare the Cache-Control response header.</li>
          <li>
            The real-world version: a logged-out user&apos;s page carried <code>Set-Cookie: token=; Max-Age=0</code> AND{" "}
            <code>public, s-maxage=86400</code>, so a shared cache could replay the logout to every user behind it.
          </li>
        </ol>
      </TryIt>

      <CodeLocation
        files={[
          { path: "app/api/cache/bad/route.ts", what: "personal data marked public (broken)" },
          { path: "app/api/cache/good/route.ts", what: "private, no-store (fixed)" },
        ]}
      />
    </>
  );
}
