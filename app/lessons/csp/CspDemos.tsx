"use client";
/**
 * Three things an attacker's injected code typically tries. With our CSP, the browser refuses all three
 * and POSTs a report to /api/csp-report each time. On the report-only page they run, but still report.
 */
import { useState } from "react";

type Result = { attempt: string; outcome: "ran" | "blocked"; detail: string };

export function CspDemos() {
  const [results, setResults] = useState<Result[]>([]);
  const add = (r: Result) => setResults((prev) => [r, ...prev].slice(0, 6));

  function tryInlineHandler() {
    // Same trick as the XSS lesson: HTML with an onerror handler. CSP blocks inline handlers.
    const box = document.getElementById("csp-target")!;
    box.innerHTML = `<img src="x" onerror="document.getElementById('csp-target').dataset.ran='yes'">`;
    setTimeout(() => {
      const ran = box.dataset.ran === "yes";
      add({ attempt: "Inline onerror handler", outcome: ran ? "ran" : "blocked", detail: ran ? "the handler ran" : "Console: Refused to execute inline event handler" });
      delete box.dataset.ran;
    }, 300);
  }

  function tryEval() {
    // eval() turns a string into code. CSP without 'unsafe-eval' forbids it (production build).
    try {
      const value = eval("6 * 7");
      add({ attempt: "eval('6 * 7')", outcome: "ran", detail: `returned ${value} (dev mode allows eval, or the policy is report-only)` });
    } catch (error) {
      add({ attempt: "eval('6 * 7')", outcome: "blocked", detail: String(error) });
    }
  }

  function tryJavascriptUrl() {
    // Navigating to javascript:… runs code. CSP treats it as an inline script and blocks it.
    const before = document.title;
    window.location.href = "javascript:document.title='HACKED via javascript: URL'";
    setTimeout(() => {
      const ran = document.title !== before;
      add({ attempt: "javascript: URL", outcome: ran ? "ran" : "blocked", detail: ran ? "the tab title changed" : "Console: Refused to run the JavaScript URL" });
      if (ran) document.title = before;
    }, 300);
  }

  return (
    <>
      <div className="row">
        <button className="btn btn-red" onClick={tryInlineHandler}>
          1. Inject an inline handler
        </button>
        <button className="btn btn-red" onClick={tryEval}>
          2. Run eval()
        </button>
        <button className="btn btn-red" onClick={tryJavascriptUrl}>
          3. Open a javascript: URL
        </button>
      </div>
      <div id="csp-target" hidden />
      <ul className="log">
        {results.length === 0 ? <li className="muted">Click an attack above.</li> : null}
        {results.map((r, i) => (
          <li key={i}>
            <span className={r.outcome === "blocked" ? "badge badge-green" : "badge badge-red"}>{r.outcome === "blocked" ? "BLOCKED" : "RAN"}</span>{" "}
            <b>{r.attempt}</b> — <span className="muted">{r.detail}</span>
          </li>
        ))}
      </ul>
    </>
  );
}
