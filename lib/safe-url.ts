/**
 * Links built from data you don't control (a token's "website", a user's profile link)
 * can carry `javascript:alert(1)`. Clicking such a link RUNS code. React does not stop this.
 *
 * Rule: only let http(s) links through. Everything else becomes a harmless "#".
 */
export function safeUrl(input: string): string {
  try {
    const url = new URL(input);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : "#";
  } catch {
    return "#"; // not a full URL at all
  }
}
