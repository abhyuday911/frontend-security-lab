"use client";
/**
 * Two links that open the attacker's page in a new tab.
 * BROKEN: rel="opener" hands the new tab a handle to THIS tab (window.opener). It redirects us to a fake page.
 * FIXED:  rel="noopener noreferrer" gives it nothing. (Browsers now default to noopener for target=_blank,
 *         so the broken version has to ask for "opener" on purpose; old browsers and window.open() don't.)
 */
import { SideBySide } from "@/app/components/Lesson";
import { useAttackerOrigin } from "@/app/components/AttackerLink";

export function TabnabLinks() {
  const origin = useAttackerOrigin();
  const href = origin ? `${origin}/evil.html#tabnab` : "#";

  return (
    <SideBySide
      broken={
        <>
          <pre>{`<a href="…" target="_blank" rel="opener">`}</pre>
          <a className="attacker-link" href={href} target="_blank" rel="opener">
            Open the &quot;free airdrop&quot; page
          </a>
          <p className="muted">Click, then come back to this tab after 2 seconds. It has been replaced.</p>
        </>
      }
      fixed={
        <>
          <pre>{`<a href="…" target="_blank" rel="noopener noreferrer">`}</pre>
          <a className="attacker-link" href={href} target="_blank" rel="noopener noreferrer">
            Open the &quot;free airdrop&quot; page
          </a>
          <p className="muted">The new tab gets no handle to this one. Nothing happens here.</p>
        </>
      }
    />
  );
}
