/** The lesson list: one place, used by the sidebar, the home page and every lesson header. */
import {
  ClipboardList,
  Cookie,
  Database,
  DoorOpen,
  ExternalLink,
  FingerprintPattern,
  KeyRound,
  Layers,
  Link,
  ListChecks,
  LogIn,
  Mail,
  RotateCcwKey,
  Shield,
  Syringe,
  Ticket,
  Timer,
  VenetianMask,
  Wallet,
  Wrench,
  type LucideIcon,
} from "lucide-react";

export type Lesson = { number: number; slug: string; icon: LucideIcon; title: string; oneLine: string; group: "Attacks" | "Login & auth" | "Hardening" };

export const LESSONS: Lesson[] = [
  { number: 1, slug: "xss", icon: Syringe, title: "XSS", oneLine: "Someone else's code running in your page.", group: "Attacks" },
  { number: 2, slug: "csp", icon: ClipboardList, title: "CSP", oneLine: "A guest list: the browser blocks scripts you didn't invite.", group: "Attacks" },
  { number: 3, slug: "cookies", icon: Cookie, title: "Cookies", oneLine: "Three flags that keep a login safe.", group: "Attacks" },
  { number: 4, slug: "csrf", icon: VenetianMask, title: "CSRF", oneLine: "Another site clicking buttons as you.", group: "Attacks" },
  { number: 5, slug: "clickjacking", icon: Layers, title: "Clickjacking", oneLine: "Your page hidden under a fake button.", group: "Attacks" },
  { number: 6, slug: "cors", icon: DoorOpen, title: "CORS", oneLine: "Which other sites may READ your API's answers.", group: "Attacks" },
  { number: 7, slug: "secrets", icon: KeyRound, title: "Secrets", oneLine: "Anything in the browser bundle is public.", group: "Attacks" },
  { number: 8, slug: "headers", icon: Shield, title: "Security headers", oneLine: "Six one-line headers, each closing a door.", group: "Hardening" },
  { number: 9, slug: "postmessage", icon: Mail, title: "postMessage", oneLine: "Check who sent a message before you trust it.", group: "Attacks" },
  { number: 10, slug: "cache", icon: Database, title: "Caching personal data", oneLine: "Never let a shared cache store one person's page.", group: "Hardening" },
  { number: 11, slug: "links", icon: Link, title: "Links & tabnabbing", oneLine: "A tab you opened can't hijack yours.", group: "Attacks" },
  { number: 12, slug: "sri", icon: FingerprintPattern, title: "SRI", oneLine: "A fingerprint check on scripts from other servers.", group: "Hardening" },
  { number: 13, slug: "login", icon: LogIn, title: "Login & passwords", oneLine: "Hash on the server, rate-limit, and never say which half was wrong.", group: "Login & auth" },
  { number: 14, slug: "sessions", icon: Timer, title: "Sessions & logout", oneLine: "A new session id on login; logout kills it on the server.", group: "Login & auth" },
  { number: 15, slug: "jwt", icon: Ticket, title: "Tokens & JWT", oneLine: "Anyone can read a JWT. Only a checked signature makes it trustworthy.", group: "Login & auth" },
  { number: 16, slug: "oauth", icon: ExternalLink, title: "OAuth & redirects", oneLine: "state, PKCE and an allowlist for every redirect.", group: "Login & auth" },
  { number: 17, slug: "wallet", icon: Wallet, title: "Wallet sign-in", oneLine: "Sign a fresh, one-time message. Never type a seed phrase.", group: "Login & auth" },
  { number: 18, slug: "reset-mfa", icon: RotateCcwKey, title: "Password reset & MFA", oneLine: "Reset links are random, short-lived and single-use.", group: "Login & auth" },
  { number: 19, slug: "validation", icon: ListChecks, title: "Input validation", oneLine: "The browser's checks are for comfort. The server's are for safety.", group: "Hardening" },
  { number: 20, slug: "hardening", icon: Wrench, title: "More hardening", oneLine: "Sandboxed iframes, Trusted Types, prototype pollution, supply chain.", group: "Hardening" },
];

export function lessonByNumber(number: number) {
  const lesson = LESSONS.find((l) => l.number === number);
  if (!lesson) throw new Error(`No lesson ${number}`);
  return lesson;
}
