import Link from "next/link";
import { Map as MapIcon } from "lucide-react";
import { LESSONS } from "./lessons/lessons";
import { AttackerLink } from "./components/AttackerLink";
import { Section } from "./components/Lesson";

export default function Home() {
  return (
    <>
      <p className="eyebrow">Frontend Security Lab</p>
      <h1>Break it, then fix it.</h1>
      <p className="one-line">
        Twenty lessons. Each shows the attack, the broken code and the fixed code side by side, running live in a real Next.js
        app.
      </p>

      <Section title="How the lab works" icon={MapIcon}>
        <ol>
          <li>
            <b>This tab is &quot;your app&quot;</b>, at <code>localhost</code>.
          </li>
          <li>
            <b>The attacker&apos;s site</b> is the same server opened as <code>127.0.0.1</code>. The browser treats it as a different
            site, so cross-site attacks really happen.
          </li>
          <li>
            Every security header is set in one file: <code>proxy.ts</code>. A few lesson pages switch one protection off on
            purpose so you can watch the attack work.
          </li>
          <li>
            Open DevTools (<code>⌥⌘I</code>): <b>Console</b> shows what the browser blocked, <b>Network → Headers</b> shows the
            protections, <b>Application → Cookies</b> shows cookie flags.
          </li>
        </ol>
        <div className="row">
          <AttackerLink hash="home">Visit the attacker&apos;s site</AttackerLink>
        </div>
      </Section>

      {(["Attacks", "Login & auth", "Hardening"] as const).map((group) => (
        <section key={group}>
          <h2 className="group-title">{group}</h2>
          <div className="cards">
            {LESSONS.filter((l) => l.group === group).map(({ slug, number, title, oneLine, icon: Icon }) => (
              <Link key={slug} href={`/lessons/${slug}`} className="card">
                <Icon size={20} strokeWidth={2} className="icon-muted" />
                <h3>
                  <span className="nav-number">{number}</span> {title}
                </h3>
                <p>{oneLine}</p>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </>
  );
}
