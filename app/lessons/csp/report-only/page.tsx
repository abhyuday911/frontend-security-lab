import Link from "next/link";
import { LessonHeader, Rule } from "@/app/components/Lesson";
import { CspDemos } from "../CspDemos";
import { CspReports } from "../CspReports";

// proxy.ts lists this path under LESSON_SWITCHES.reportOnlyCsp:
// the same policy is sent as Content-Security-Policy-Report-Only, so nothing is blocked.
export default function CspReportOnlyLesson() {
  return (
    <>
      <LessonHeader number={2} title="CSP in report-only mode" oneLine="Same policy, but the browser only REPORTS what it would block." />
      <Rule>Here the attacks RUN (nothing is blocked), yet every one still sends a report. Use this to test a policy safely.</Rule>
      <section className="try-it">
        <h2>Attack this page</h2>
        <CspDemos />
      </section>
      <section className="try-it">
        <h2>Reports the browser sent</h2>
        <CspReports />
      </section>
      <p className="muted">
        Back to the <Link href="/lessons/csp">enforcing version</Link>.
      </p>
    </>
  );
}
