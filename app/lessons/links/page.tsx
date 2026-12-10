import { AttackFlow, CodeLocation, LessonHeader, Rule, TryIt } from "@/app/components/Lesson";
import { TabnabLinks } from "./TabnabLinks";

export default function LinksLesson() {
  return (
    <>
      <LessonHeader number={11} title="Links & reverse tabnabbing" oneLine="A page you open in a new tab can secretly swap the tab you came from." />

      <AttackFlow
        steps={[
          { icon: "link", text: "You click a link that opens in a new tab" },
          { icon: "anchor", text: "The new page uses window.opener to reach back to your tab" },
          { icon: "attacker", text: "It swaps your tab for a fake 'session expired, log in again' page" },
        ]}
      />

      <Rule>External links get rel=&quot;noopener noreferrer&quot;. And a Cross-Origin-Opener-Policy header cuts the handle from the server side too.</Rule>

      <TabnabLinks />

      <TryIt>
        <ol>
          <li>Click the broken link, wait 2 seconds, then come back to this tab: it&apos;s been replaced by the attacker&apos;s page.</li>
          <li>Press Back, then try the fixed link: this tab stays put.</li>
          <li>
            This lesson page is sent WITHOUT <code>Cross-Origin-Opener-Policy</code> (see <code>proxy.ts</code>). Every other page has it,
            and on those pages even the broken link can&apos;t reach back. Defence in depth again.
          </li>
        </ol>
      </TryIt>

      <CodeLocation
        files={[
          { path: "app/lessons/links/TabnabLinks.tsx", what: "the two links" },
          { path: "public/evil.html", what: "the window.opener trick (#tabnab)" },
          { path: "proxy.ts", what: "Cross-Origin-Opener-Policy, off only on this page" },
        ]}
      />
    </>
  );
}
