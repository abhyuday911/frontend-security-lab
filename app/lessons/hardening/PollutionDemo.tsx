"use client";
/**
 * Prototype pollution: a naive deep-merge of user JSON can write to Object.prototype,
 * and then EVERY object in the app suddenly has that property (e.g. isAdmin: true).
 * This demo cleans up after itself.
 */
import { useState } from "react";
import { SideBySide } from "@/app/components/Lesson";

const ATTACK = `{"theme":"dark","__proto__":{"isAdmin":true}}`;
type Obj = Record<string, unknown>;

// ❌ Copies every key, including "__proto__", which reaches the shared prototype.
function naiveMerge(target: Obj, source: Obj) {
  for (const key in source) {
    const value = source[key];
    if (value && typeof value === "object") naiveMerge((target[key] ??= {}) as Obj, value as Obj);
    else target[key] = value;
  }
  return target;
}

// ✅ Skips the three keys that reach prototypes, and builds on objects with no prototype at all.
const FORBIDDEN = new Set(["__proto__", "constructor", "prototype"]);
function safeMerge(target: Obj, source: Obj) {
  for (const key of Object.keys(source)) {
    if (FORBIDDEN.has(key)) continue;
    const value = source[key];
    if (value && typeof value === "object") safeMerge((target[key] ??= Object.create(null)) as Obj, value as Obj);
    else target[key] = value;
  }
  return target;
}

export function PollutionDemo() {
  const [input, setInput] = useState(ATTACK);
  const [brokenResult, setBrokenResult] = useState<string | null>(null);
  const [fixedResult, setFixedResult] = useState<string | null>(null);

  function run(merge: typeof naiveMerge, set: (s: string) => void) {
    merge({}, JSON.parse(input));
    // A brand-new, empty object, made at runtime. (Not `({}).isAdmin`: the production minifier
    // folds that to undefined at build time, because it assumes nobody changed Object.prototype.)
    const probe = JSON.parse("{}") as Obj;
    const polluted = probe.isAdmin === true;
    set(polluted ? "😈 ({}).isAdmin === true: every object in the app is now 'admin'" : "🛡️ ({}).isAdmin is undefined: nothing leaked");
    delete (Object.prototype as Obj).isAdmin; // clean up so the rest of the lab is unaffected
  }

  return (
    <>
      <label htmlFor="pollution-input">User-supplied settings JSON</label>
      <input id="pollution-input" type="text" value={input} onChange={(e) => setInput(e.target.value)} />
      <SideBySide
        broken={
          <>
            <pre>{`for (key in source) target[key] = …`}</pre>
            <button className="btn btn-red" onClick={() => run(naiveMerge, setBrokenResult)}>
              Merge it
            </button>
            {brokenResult ? <p className="hacked">{brokenResult}</p> : null}
          </>
        }
        fixed={
          <>
            <pre>{`skip __proto__ / constructor / prototype\nObject.create(null) for new levels`}</pre>
            <button className="btn btn-primary" onClick={() => run(safeMerge, setFixedResult)}>
              Merge it
            </button>
            {fixedResult ? <p className="safe">{fixedResult}</p> : null}
          </>
        }
      />
    </>
  );
}
