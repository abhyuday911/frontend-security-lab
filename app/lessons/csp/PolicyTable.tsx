/**
 * Prints the CSP that proxy.ts put on THIS request, one rule per row, with what each rule means.
 * It's a server component: it reads the request header proxy.ts set.
 */
import { headers } from "next/headers";

const MEANING: Record<string, string> = {
  "default-src": "Fallback for anything not listed: 'self' = only this site",
  "script-src": "Which scripts may run. Only ones carrying today's nonce (a random one-time password)",
  "style-src": "Which styles may apply",
  "img-src": "Where images may load from",
  "connect-src": "Where fetch() and WebSockets may connect",
  "frame-src": "What this page may embed in an <iframe>",
  "object-src": "Old plugin tags (<object>, <embed>). 'none' = never",
  "base-uri": "Stops an injected <base> tag from redirecting every link",
  "form-action": "Where forms may submit",
  "frame-ancestors": "Who may put THIS page in a frame. 'none' stops clickjacking",
  "report-uri": "Where the browser sends a report each time it blocks something",
};

export async function PolicyTable() {
  const policy = (await headers()).get("content-security-policy") ?? "";
  const rules = policy.split(";").map((part) => part.trim()).filter(Boolean);

  return (
    <table className="headers">
      <thead>
        <tr>
          <th>Rule</th>
          <th>Value on this request</th>
          <th>Means</th>
        </tr>
      </thead>
      <tbody>
        {rules.map((rule) => {
          const [name, ...values] = rule.split(" ");
          return (
            <tr key={name}>
              <td>
                <code>{name}</code>
              </td>
              <td>
                <code>{values.join(" ")}</code>
              </td>
              <td className="muted">{MEANING[name] ?? ""}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
