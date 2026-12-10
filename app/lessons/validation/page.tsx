import { AttackFlow, CodeLocation, LessonHeader, Rule, Section, TryIt } from "@/app/components/Lesson";
import { ValidationDemo } from "./ValidationDemo";

export default function ValidationLesson() {
  return (
    <>
      <LessonHeader number={19} title="Input validation" oneLine="The browser's form checks are for comfort. Only the server's checks are security." />

      <AttackFlow
        steps={[
          { icon: "input", text: "The form only allows positive amounts" },
          { icon: "code", text: "Attacker skips the form: fetch('/api/transfer', { amount: -500 })" },
          { icon: "money", text: "The server trusts it: sending -500 ADDS 500 to their balance" },
        ]}
      />

      <Rule>Validate every input on the server with a schema (zod): type, range, length, format. Reject anything else. Client checks are UX only.</Rule>

      <ValidationDemo />

      <TryIt>
        <ol>
          <li>Type a negative amount in either form and submit: the browser stops you. That&apos;s UX.</li>
          <li>
            Click <b>Bypass the browser</b>: the broken server takes -500 and the balance goes UP. The fixed one answers with field
            errors.
          </li>
          <li>
            The same bypass works with DevTools → Console, <code>curl</code>, or editing the request in DevTools → Network.
          </li>
        </ol>
      </TryIt>

      <Section title="Where validation goes">
        <ul>
          <li>
            <b>Every trust boundary</b>: API routes, Server Actions (they&apos;re public endpoints too), webhooks, URL params, and data
            from other services or the blockchain.
          </li>
          <li>
            <b>Allow-list, don&apos;t deny-list</b>: say what IS allowed (an address format, a number range), not which bad
            characters to strip.
          </li>
          <li>
            Validate, then <b>encode on output</b> for where it goes: React text (lesson 1), SQL with parameters, URLs with{" "}
            <code>encodeURIComponent</code>.
          </li>
          <li>
            Share the schema: the same zod object can drive the form&apos;s hints and the server&apos;s check, so they never drift apart.
          </li>
        </ul>
      </Section>

      <CodeLocation
        files={[
          { path: "app/api/validate/route.ts", what: "trusting vs zod-validated" },
          { path: "app/lessons/validation/ValidationDemo.tsx", what: "the form and the bypass" },
        ]}
      />
    </>
  );
}
