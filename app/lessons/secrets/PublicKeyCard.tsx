"use client";
/**
 * This runs in the BROWSER. Only NEXT_PUBLIC_* variables are copied into the browser bundle.
 * A normal variable reads as undefined here, because Next.js never sends it.
 *
 * Try: import { SERVER_SECRET } from "@/lib/secrets.server" in this file, then run `bun run build`.
 * The build fails with a "server-only" error. That's the guard doing its job.
 */
export function PublicKeyCard() {
  const publicKey = process.env.NEXT_PUBLIC_LAB_PUBLIC_KEY ?? "pk_demo_public_key";
  const serverSecret = process.env.LAB_SERVER_SECRET; // undefined in the browser

  return (
    <div className="output">
      <div>
        <code>process.env.NEXT_PUBLIC_LAB_PUBLIC_KEY</code> → <span className="hacked">{publicKey}</span>
      </div>
      <div>
        <code>process.env.LAB_SERVER_SECRET</code> → <span className="safe">{String(serverSecret)}</span>
      </div>
    </div>
  );
}
