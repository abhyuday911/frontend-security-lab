import { headers } from "next/headers";
import { Suspense } from "react";
import { AttackFlow, CodeLocation, LessonHeader, Rule, SideBySide, TryIt } from "@/app/components/Lesson";
import { SriStatus } from "./SriStatus";

// The fingerprint (hash) of public/vendor/good.js, worked out once with:
//   openssl dgst -sha384 -binary public/vendor/good.js | openssl base64 -A
// tampered.js is declared with the SAME hash, but its content is different, like a file swapped by a hacked CDN.
const GOOD_JS_HASH = "sha384-whDZ/TWVKg78XxrJBdaEv6LpoAgqXm8+z+OXdTEW5ajftvaNHjcYimXO98dSDE1y";

export default function SriLesson() {
  return (
    <>
      <LessonHeader number={12} title="SRI (Subresource Integrity)" oneLine="A fingerprint check: the browser runs a script only if it's byte-for-byte the file you expected." />

      <AttackFlow
        steps={[
          { icon: "globe", text: "Your page loads a library from someone else's CDN" },
          { icon: "attacker", text: "The CDN is hacked and the file is swapped for a malicious one" },
          { icon: "list", text: "With SRI, the hash doesn't match, so the browser refuses to run it" },
        ]}
      />

      <Rule>Every script or stylesheet from another server gets an integrity=&quot;sha384-…&quot; attribute (and crossorigin=&quot;anonymous&quot;).</Rule>

      <Suspense fallback={<p className="muted">Loading…</p>}>
        <VendorScripts />
      </Suspense>

      <TryIt>
        <ol>
          <li>good.js ran (hash matched). tampered.js was refused (the browser checked the file and the hash didn&apos;t match).</li>
          <li>
            DevTools → Console: &quot;Failed to find a valid digest in the &apos;integrity&apos; attribute&quot; for tampered.js.
          </li>
          <li>
            Change one character in <code>public/vendor/good.js</code>, rebuild, reload: now good.js is refused too.
          </li>
          <li>
            For your OWN Next.js bundles there&apos;s an experimental switch, <code>experimental.sri</code> in{" "}
            <code>next.config.ts</code>. It hashes every chunk at build time, an alternative to nonces that keeps pages static.
          </li>
        </ol>
      </TryIt>

      <CodeLocation
        files={[
          { path: "app/lessons/sri/page.tsx", what: "the two <script integrity> tags" },
          { path: "public/vendor/good.js, public/vendor/tampered.js", what: "the 'CDN' files" },
        ]}
      />
    </>
  );
}

async function VendorScripts() {
  // Our CSP only runs scripts that carry this request's nonce, so these tags carry it too.
  // The nonce says "I invited this script"; the integrity hash says "and it's the exact file I invited".
  const nonce = (await headers()).get("x-nonce") ?? undefined;

  return (
    <>
      <script async src="/vendor/good.js" integrity={GOOD_JS_HASH} crossOrigin="anonymous" nonce={nonce} />
      <script async src="/vendor/tampered.js" integrity={GOOD_JS_HASH} crossOrigin="anonymous" nonce={nonce} />

      <SideBySide
        broken={
          <>
            <pre>{`<script src="https://cdn.example/lib.js">`}</pre>
            <p className="muted">No fingerprint: whatever the CDN serves today runs with full power on your page.</p>
            <p>
              tampered.js (same declared hash, different content): <SriStatus script="tampered" />
            </p>
          </>
        }
        fixed={
          <>
            <pre>{`<script src="https://cdn.example/lib.js"\n  integrity="sha384-whDZ…E1y"\n  crossorigin="anonymous">`}</pre>
            <p>
              good.js: <SriStatus script="good" />
            </p>
          </>
        }
      />
    </>
  );
}
