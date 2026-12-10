import { AttackFlow, CodeLocation, LessonHeader, Rule, SideBySide, TryIt } from "@/app/components/Lesson";
import { SERVER_SECRET } from "@/lib/secrets.server";
import { PublicKeyCard } from "./PublicKeyCard";

export default function SecretsLesson() {
  // This page is a server component, so it may read the server secret. It shows only the first characters.
  const masked = `${SERVER_SECRET.slice(0, 8)}…`;

  return (
    <>
      <LessonHeader number={7} title="Secrets in the frontend" oneLine="Anything shipped to the browser is public. Anyone can open DevTools and read it." />

      <AttackFlow
        steps={[
          { icon: "user", text: "Dev puts an API key in a NEXT_PUBLIC_ variable to make a fetch work" },
          { icon: "package", text: "Next.js copies it into the JavaScript bundle" },
          { icon: "search", text: "Anyone searches the bundle (DevTools → Sources) and uses the key" },
        ]}
      />

      <Rule>Keys with real power stay on the server. NEXT_PUBLIC_ means &quot;published to everyone&quot;.</Rule>

      <SideBySide
        broken={
          <>
            <p>
              A <code>NEXT_PUBLIC_</code> value, read in a client component (it&apos;s in the bundle):
            </p>
            <PublicKeyCard />
            <p className="muted">Fine for things meant to be public (a site URL, a publishable key). Never for a secret.</p>
          </>
        }
        fixed={
          <>
            <p>
              A secret in <code>lib/secrets.server.ts</code>, with <code>import &quot;server-only&quot;</code> at the top:
            </p>
            <div className="output">
              Read on the server: <span className="safe">{masked}</span>
            </div>
            <p className="muted">
              The browser calls YOUR server route, and the server uses the key. A client component that imports this file breaks
              the build.
            </p>
          </>
        }
      />

      <TryIt>
        <ol>
          <li>
            DevTools → Sources → search all files (<code>⌥⌘F</code>) for <code>pk_demo_public_key</code>: it&apos;s there. Search for{" "}
            <code>sk_demo</code>: it isn&apos;t.
          </li>
          <li>
            Copy <code>.env.example</code> to <code>.env.local</code>, change the values, rebuild, and search again.
          </li>
          <li>
            Add <code>import {"{ SERVER_SECRET }"} from &quot;@/lib/secrets.server&quot;</code> to <code>PublicKeyCard.tsx</code> and run{" "}
            <code>bun run build</code>: it refuses to build.
          </li>
        </ol>
      </TryIt>

      <CodeLocation
        files={[
          { path: "lib/secrets.server.ts", what: "the server-only secret" },
          { path: "app/lessons/secrets/PublicKeyCard.tsx", what: "what the browser can see" },
          { path: ".env.example", what: "where real values would go (.env.local is git-ignored)" },
        ]}
      />
    </>
  );
}
