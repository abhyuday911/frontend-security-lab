"use client";
/**
 * This page is sent with: Content-Security-Policy-Report-Only: require-trusted-types-for 'script'
 * So a raw string assigned to innerHTML (an XSS sink) gets REPORTED. In enforce mode it would throw.
 * Trusted Types make dangerous sinks accept only values that went through a policy you wrote (e.g. DOMPurify).
 */
import { useState } from "react";

export function TrustedTypesDemo() {
  const [done, setDone] = useState(false);

  function useRawSink() {
    const box = document.getElementById("tt-target")!;
    box.innerHTML = "<b>raw string into innerHTML</b>"; // reported as a Trusted Types violation
    setDone(true);
  }

  return (
    <>
      <button className="btn btn-red" onClick={useRawSink}>
        Assign a raw string to innerHTML
      </button>
      <div id="tt-target" className="output" />
      {done ? <p className="muted">Now look at the reports below: a &quot;require-trusted-types-for&quot; entry just arrived.</p> : null}
    </>
  );
}
