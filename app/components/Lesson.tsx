/**
 * The shape of every lesson page, so each one reads the same way:
 *
 *   ┌───────────────────────────────────────────────┐
 *   │ [icon] Lesson 1 · XSS      "in one line"      │
 *   │ [ the attack, as a 3-step picture ]            │
 *   │ ┌── ✕ BROKEN ───────┐ ┌── ✓ FIXED ────────┐    │
 *   │ │ live demo         │ │ live demo         │    │
 *   │ └───────────────────┘ └───────────────────┘    │
 *   │ Try it · Where the code is                     │
 *   └───────────────────────────────────────────────┘
 *
 * Styling follows the Blink brand kit: greyscale does the work, white is the action,
 * mint/coral only for things that changed (here: fixed/broken), lime only for "live".
 */
import type { ReactNode } from "react";
import {
  Anchor, ArrowRight, Ban, Banknote, Bug, CircleCheck, CircleX, Clock, Code, Cookie, Crosshair, ExternalLink,
  Eye, FileCode, FingerprintPattern, FlaskConical, FolderOpen, Gift, Globe, Hash, KeyRound, Layers, Lightbulb,
  Link, ListChecks, Lock, Mail, MousePointerClick, Package, PenLine, Puzzle, Search, Send, Server, ShieldCheck,
  Skull, Smartphone, TextCursorInput, Ticket, Timer, User, Users, Wallet, type LucideIcon,
} from "lucide-react";
import { lessonByNumber } from "@/app/lessons/lessons";

/** Icons the attack-flow pictures can use, by name. Lucide only, per the brand kit. */
const STEP_ICONS = {
  anchor: Anchor, ban: Ban, bug: Bug, clock: Clock, code: Code, cookie: Cookie, target: Crosshair, redirect: ExternalLink,
  eye: Eye, page: FileCode, hash: FingerprintPattern, gift: Gift, globe: Globe, number: Hash, key: KeyRound, frame: Layers,
  link: Link, list: ListChecks, lock: Lock, mail: Mail, money: Banknote, click: MousePointerClick, package: Package,
  pen: PenLine, puzzle: Puzzle, search: Search, send: Send, server: Server, shield: ShieldCheck, attacker: Skull,
  phone: Smartphone, input: TextCursorInput, ticket: Ticket, timer: Timer, user: User, users: Users, wallet: Wallet,
} satisfies Record<string, LucideIcon>;

export type StepIcon = keyof typeof STEP_ICONS;

export function LessonHeader(props: { number: number; title: string; oneLine: string }) {
  const { icon: Icon } = lessonByNumber(props.number);
  return (
    <header className="lesson-header">
      <div className="lesson-icon">
        <Icon size={28} strokeWidth={2} />
      </div>
      <div>
        <p className="eyebrow">Lesson {props.number}</p>
        <h1>{props.title}</h1>
        <p className="one-line">{props.oneLine}</p>
      </div>
    </header>
  );
}

/** The attack as a row of boxes with arrows: the quickest picture of what happens. */
export function AttackFlow({ steps }: { steps: { icon: StepIcon; text: string }[] }) {
  return (
    <ol className="flow">
      {steps.map((step, i) => {
        const Icon = STEP_ICONS[step.icon];
        return (
          <li key={i} className="flow-step">
            <span className="flow-number">{i + 1}</span>
            <Icon size={18} strokeWidth={2} className={step.icon === "attacker" ? "icon-down" : "icon-muted"} />
            <span>{step.text}</span>
            {i < steps.length - 1 ? <ArrowRight size={16} className="flow-arrow" aria-hidden /> : null}
          </li>
        );
      })}
    </ol>
  );
}

export function SideBySide({ broken, fixed }: { broken: ReactNode; fixed: ReactNode }) {
  return (
    <div className="side-by-side">
      <section className="panel panel-broken">
        <h2>
          <CircleX size={16} /> Broken
        </h2>
        {broken}
      </section>
      <section className="panel panel-fixed">
        <h2>
          <CircleCheck size={16} /> Fixed
        </h2>
        {fixed}
      </section>
    </div>
  );
}

/** A titled card. Used for "Try it", explanations and live demos. */
export function Section({ title, icon: Icon = Lightbulb, children }: { title: string; icon?: LucideIcon; children: ReactNode }) {
  return (
    <section className="card-section">
      <h2>
        <Icon size={16} className="icon-muted" /> {title}
      </h2>
      {children}
    </section>
  );
}

export function TryIt({ children }: { children: ReactNode }) {
  return (
    <Section title="Try it" icon={FlaskConical}>
      {children}
    </Section>
  );
}

export function CodeLocation({ files }: { files: { path: string; what: string }[] }) {
  return (
    <Section title="Where the code is" icon={FolderOpen}>
      <ul>
        {files.map((file) => (
          <li key={file.path}>
            <code>{file.path}</code> — {file.what}
          </li>
        ))}
      </ul>
    </Section>
  );
}

export function Rule({ children }: { children: ReactNode }) {
  return (
    <p className="rule">
      <ShieldCheck size={16} className="rule-icon" /> {children}
    </p>
  );
}
