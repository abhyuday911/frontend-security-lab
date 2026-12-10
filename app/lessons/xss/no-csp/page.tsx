import Link from "next/link";
import { LessonHeader, Rule } from "@/app/components/Lesson";
import { XssDemo } from "../XssDemo";

// proxy.ts lists this path under LESSON_SWITCHES.noCsp, so this page is sent WITHOUT a CSP header.
export default function XssNoCspLesson() {
  return (
    <>
      <LessonHeader number={1} title="XSS with no CSP" oneLine="The same broken page, without the seatbelt. Watch the broken side." />
      <Rule>No CSP here. The red banner at the bottom is the attacker&apos;s code running in this page.</Rule>
      <XssDemo />
      <p className="muted">
        Back to the <Link href="/lessons/xss">protected version</Link>, where CSP blocks the same attack.
      </p>
    </>
  );
}
