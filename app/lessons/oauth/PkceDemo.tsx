"use client";
/**
 * PKCE in 3 lines, live in your browser (Web Crypto, no library):
 *   code_verifier  = 32 random bytes              (kept secret in the browser)
 *   code_challenge = base64url(SHA-256(verifier)) (sent with the login redirect)
 *   later, the app sends the verifier; the provider hashes it and compares.
 * A stolen authorization code is useless without the verifier.
 */
import { useState } from "react";

const toBase64Url = (bytes: Uint8Array) =>
  btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

export function PkceDemo() {
  const [values, setValues] = useState<{ state: string; verifier: string; challenge: string } | null>(null);

  async function generate() {
    const verifier = toBase64Url(crypto.getRandomValues(new Uint8Array(32)));
    const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier)));
    setValues({ state: toBase64Url(crypto.getRandomValues(new Uint8Array(16))), verifier, challenge: toBase64Url(digest) });
  }

  const authorizeUrl = values
    ? `https://provider.example/authorize?response_type=code&client_id=lab&redirect_uri=${encodeURIComponent("https://my-app.com/callback")}&state=${values.state}&code_challenge=${values.challenge}&code_challenge_method=S256`
    : "";

  return (
    <>
      <button className="btn btn-primary" onClick={generate}>
        Generate state + PKCE
      </button>
      {values ? (
        <table className="headers">
          <tbody>
            <tr>
              <td>
                <code>state</code>
              </td>
              <td>
                <code>{values.state}</code>
              </td>
              <td className="muted">Saved in a cookie. The callback must bring back the same value, or it&apos;s a forged login (login CSRF).</td>
            </tr>
            <tr>
              <td>
                <code>code_verifier</code>
              </td>
              <td>
                <code>{values.verifier}</code>
              </td>
              <td className="muted">Secret. Stays with the app until step 4.</td>
            </tr>
            <tr>
              <td>
                <code>code_challenge</code>
              </td>
              <td>
                <code>{values.challenge}</code>
              </td>
              <td className="muted">SHA-256 of the verifier. Safe to put in the URL.</td>
            </tr>
          </tbody>
        </table>
      ) : null}
      {authorizeUrl ? <pre>{authorizeUrl}</pre> : null}
    </>
  );
}
