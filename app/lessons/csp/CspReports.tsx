"use client";
/** The violation reports the browser sent to /api/csp-report. In production these go to your logs or Sentry. */
import { useEffect, useState } from "react";

type Report = { blocked: string; directive: string; page: string; at: string };

export function CspReports() {
  const [reports, setReports] = useState<Report[]>([]);

  async function refresh() {
    const res = await fetch("/api/csp-report", { cache: "no-store" });
    setReports(await res.json());
  }

  async function clear() {
    await fetch("/api/csp-report", { method: "DELETE" });
    setReports([]);
  }

  useEffect(() => {
    void refresh();
    const timer = setInterval(refresh, 2000); // the browser sends reports a moment after blocking
    return () => clearInterval(timer);
  }, []);

  return (
    <>
      <div className="row">
        <button className="btn" onClick={refresh}>
          Refresh
        </button>
        <button className="btn" onClick={clear}>
          Clear
        </button>
      </div>
      <ul className="log">
        {reports.length === 0 ? <li className="muted">No reports yet. Try the attacks, here or on the XSS lesson.</li> : null}
        {reports.map((r, i) => (
          <li key={i}>
            📮 <b>{r.directive}</b> blocked <code>{r.blocked}</code> <span className="muted">on {r.page}</span>
          </li>
        ))}
      </ul>
    </>
  );
}
