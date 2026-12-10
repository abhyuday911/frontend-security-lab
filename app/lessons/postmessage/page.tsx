import { AttackFlow, CodeLocation, LessonHeader, Rule, TryIt } from "@/app/components/Lesson";
import { MessageListeners } from "./MessageListeners";

export default function PostMessageLesson() {
  return (
    <>
      <LessonHeader number={9} title="postMessage" oneLine="Frames, popups and widgets talk with messages. Anyone can send one, so check who sent it." />

      <AttackFlow
        steps={[
          { icon: "puzzle", text: "Your page listens for messages (from a chart iframe, a wallet popup…)" },
          { icon: "attacker", text: "Any other window can call yourWindow.postMessage(anything)" },
          { icon: "target", text: "Without an origin check, your code obeys the attacker" },
        ]}
      />

      <Rule>Every message listener starts with: if (event.origin !== the origin I expect) return. When sending, name the target origin instead of &quot;*&quot;.</Rule>

      <MessageListeners />

      <TryIt>
        <ol>
          <li>Both frames send a &quot;set my display name&quot; message every few seconds.</li>
          <li>The broken listener takes the attacker&apos;s name. The fixed one ignores it and only takes ours.</li>
          <li>
            This page&apos;s CSP allows exactly one outside frame source (<code>frame-src</code> in <code>proxy.ts</code>). Remove it and
            the attacker frame won&apos;t load at all: another layer.
          </li>
        </ol>
      </TryIt>

      <CodeLocation
        files={[
          { path: "app/lessons/postmessage/MessageListeners.tsx", what: "the broken and fixed listeners" },
          { path: "public/trusted-child.html, public/evil-child.html", what: "the two senders" },
        ]}
      />
    </>
  );
}
