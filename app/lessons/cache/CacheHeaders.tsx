"use client";
/** Calls both endpoints and shows the Cache-Control header each one sends. */
import { useEffect, useState } from "react";
import { SideBySide } from "@/app/components/Lesson";

export function CacheHeaders() {
  const [bad, setBad] = useState<string | null>(null);
  const [good, setGood] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/cache/bad", { cache: "no-store" }).then((r) => setBad(r.headers.get("cache-control")));
    fetch("/api/cache/good", { cache: "no-store" }).then((r) => setGood(r.headers.get("cache-control")));
  }, []);

  return (
    <SideBySide
      broken={
        <>
          <p>
            <code>/api/cache/bad</code> returns someone&apos;s profile with:
          </p>
          <pre>{`Cache-Control: ${bad ?? "…"}`}</pre>
          <p className="muted">&quot;Any cache may keep this for 24 hours and give it to anyone.&quot;</p>
        </>
      }
      fixed={
        <>
          <p>
            <code>/api/cache/good</code> returns the same profile with:
          </p>
          <pre>{`Cache-Control: ${good ?? "…"}`}</pre>
          <p className="muted">&quot;Nobody stores this. Ask the server every time.&quot;</p>
        </>
      }
    />
  );
}
