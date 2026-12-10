"use client";
/** Links through our redirect endpoint: one normal destination, three attacker destinations. */
import { useAttackerOrigin } from "@/app/components/AttackerLink";

export function RedirectLinks({ mode }: { mode: "unsafe" | "safe" }) {
  const attacker = useAttackerOrigin();
  const host = attacker.replace("http://", "");
  const targets = [
    { label: "Normal: /lessons/sessions", next: "/lessons/sessions" },
    { label: "Attacker: full URL", next: `${attacker}/phish.html` },
    { label: "Sneaky: //host", next: `//${host}/phish.html` },
    { label: "Sneaky: /\\host", next: `/\\${host}/phish.html` },
  ];
  return (
    <ul className="log">
      {targets.map((t) => (
        <li key={t.label}>
          <a href={`/api/redirect?mode=${mode}&next=${encodeURIComponent(t.next)}`}>{t.label}</a>
        </li>
      ))}
    </ul>
  );
}
