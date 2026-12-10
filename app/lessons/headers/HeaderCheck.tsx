"use client";
/** Fetches this very page again and lists which security headers came back. */
import { useEffect, useState } from "react";

const EXPECTED = [
  { name: "content-security-policy", blocks: "Injected scripts, unknown frames and connections (lessons 1, 2)" },
  { name: "x-frame-options", blocks: "Clickjacking in old browsers (lesson 5)" },
  { name: "strict-transport-security", blocks: "Downgrade to plain http on public Wi-Fi (ignored on localhost)" },
  { name: "x-content-type-options", blocks: "A file labelled image or text being run as a script" },
  { name: "referrer-policy", blocks: "Full URLs (with ids or tokens) leaking to sites you link to" },
  { name: "permissions-policy", blocks: "Camera, mic, location and payment APIs this site never uses" },
  { name: "cross-origin-opener-policy", blocks: "Pages you open (or that open you) reaching into this tab (lesson 11)" },
  { name: "x-powered-by", blocks: "Should be MISSING: it advertises your framework to attackers", shouldBeMissing: true },
];

export function HeaderCheck() {
  const [found, setFound] = useState<Record<string, string | null> | null>(null);

  useEffect(() => {
    fetch(window.location.pathname, { cache: "no-store" }).then((res) => {
      setFound(Object.fromEntries(EXPECTED.map((h) => [h.name, res.headers.get(h.name)])));
    });
  }, []);

  return (
    <table className="headers">
      <thead>
        <tr>
          <th>Header</th>
          <th>On this page?</th>
          <th>What it blocks</th>
        </tr>
      </thead>
      <tbody>
        {EXPECTED.map((h) => {
          const value = found?.[h.name] ?? null;
          const good = h.shouldBeMissing ? value === null : value !== null;
          return (
            <tr key={h.name}>
              <td>
                <code>{h.name}</code>
                {value ? <div className="muted">{value.length > 70 ? `${value.slice(0, 70)}…` : value}</div> : null}
              </td>
              <td>{found === null ? "…" : <span className={good ? "badge badge-green" : "badge badge-red"}>{good ? "✓ good" : "✗ missing"}</span>}</td>
              <td className="muted">{h.blocks}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
