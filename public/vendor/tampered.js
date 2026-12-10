// Pretend a hacked CDN swapped this file. The page still declares the ORIGINAL fingerprint,
// so the browser refuses to run it. If this flag is ever set, SRI failed.
window.__sriTamperedRan = true;
