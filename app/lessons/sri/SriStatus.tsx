"use client";
/**
 * Shows whether each vendor script ran. The scripts only set a flag on window
 * (window.__sriGoodRan / window.__sriTamperedRan). This component reads the flags after the page is live.
 */
import { useEffect, useState } from "react";

type Flags = { __sriGoodRan?: boolean; __sriTamperedRan?: boolean };

export function SriStatus({ script }: { script: "good" | "tampered" }) {
  const [ran, setRan] = useState<boolean | null>(null);

  useEffect(() => {
    const key = script === "good" ? "__sriGoodRan" : "__sriTamperedRan";
    const started = Date.now();
    const timer = setInterval(() => {
      const flag = Boolean((window as Flags)[key]);
      if (flag || Date.now() - started > 3000) {
        setRan(flag);
        clearInterval(timer);
      }
    }, 100);
    return () => clearInterval(timer);
  }, [script]);

  if (ran === null) return <span className="muted">checking…</span>;
  if (script === "good") return ran ? <span className="safe">✅ ran: its fingerprint matched</span> : <span className="hacked">did not run</span>;
  return ran ? <span className="hacked">😈 ran (SRI failed!)</span> : <span className="safe">🛡️ refused: fingerprint didn&apos;t match</span>;
}
