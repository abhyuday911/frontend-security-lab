import { LessonHeader, Rule } from "@/app/components/Lesson";
import { DeleteButton } from "../DeleteButton";

// proxy.ts lists this path under LESSON_SWITCHES.frameable: no frame-ancestors, no X-Frame-Options.
export default function FrameableTwin() {
  return (
    <>
      <LessonHeader number={5} title="The frameable twin" oneLine="This page has NO frame protection. Any site can embed it." />
      <Rule>This is the broken version. The attacker&apos;s site frames THIS page and hides it under a fake button.</Rule>
      <DeleteButton />
    </>
  );
}
