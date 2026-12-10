/**
 * `import "server-only"` makes the BUILD FAIL if any client component imports this file.
 * That's how a secret API key is kept out of the JavaScript sent to browsers.
 *
 * Try it: import SERVER_SECRET in app/lessons/secrets/PublicKeyCard.tsx ("use client") and run `bun run build`.
 */
import "server-only";

export const SERVER_SECRET = process.env.LAB_SERVER_SECRET ?? "sk_demo_never_shown_to_browsers";
