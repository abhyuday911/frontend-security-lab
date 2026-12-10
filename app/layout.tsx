import type { Metadata } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";
import Link from "next/link";
import { connection } from "next/server";
import { ShieldCheck } from "lucide-react";
import { LESSONS, type Lesson } from "./lessons/lessons";
import "./globals.css";

// Blink brand kit type: IBM Plex Sans for everything people read, IBM Plex Mono for technical text.
// Real weights only: 400, 500, 600. next/font downloads them at build time and serves them from
// this site, so the CSP's font-src 'self' allows them.
const plexSans = IBM_Plex_Sans({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-sans" });
const plexMono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-mono" });

export const metadata: Metadata = {
  title: "Frontend Security Lab",
  description: "Break it, then fix it: XSS, CSP, cookies, CSRF, login, sessions, JWT, OAuth, wallets and more.",
};

// A nonce-based CSP needs a fresh nonce in every response, so every page must render
// per request (Next.js can't stamp a per-request nonce into a page built ahead of time).
// This is a deliberate trade: security over static speed. The CSP lesson explains the other option (SRI).
export const instant = false;

const GROUPS: Lesson["group"][] = ["Attacks", "Login & auth", "Hardening"];

export default async function RootLayout({ children }: LayoutProps<"/">) {
  await connection(); // render at request time, so proxy.ts's nonce reaches every <script>

  return (
    <html lang="en" className={`${plexSans.variable} ${plexMono.variable}`}>
      <body>
        <aside className="sidebar">
          <Link href="/" className="brand">
            <ShieldCheck size={18} /> Security Lab
          </Link>
          {GROUPS.map((group) => (
            <nav key={group} className="nav-group">
              <p className="nav-heading">{group}</p>
              {LESSONS.filter((l) => l.group === group).map(({ slug, number, title, icon: Icon }) => (
                <Link key={slug} href={`/lessons/${slug}`} className="nav-item">
                  <Icon size={16} strokeWidth={2} className="icon-muted" />
                  <span className="nav-number">{number}</span>
                  {title}
                </Link>
              ))}
            </nav>
          ))}
        </aside>
        <main className="content">{children}</main>
      </body>
    </html>
  );
}
