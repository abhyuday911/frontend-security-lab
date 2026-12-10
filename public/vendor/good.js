// A "third-party" script. The page declares its sha384 fingerprint; it matches, so the browser runs it.
// It only sets a flag: outside scripts must not edit HTML that React renders (React would undo it).
window.__sriGoodRan = true;
