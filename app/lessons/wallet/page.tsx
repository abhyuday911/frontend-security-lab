import { AttackFlow, CodeLocation, LessonHeader, Rule, Section, TryIt } from "@/app/components/Lesson";
import { WalletDemo } from "./WalletDemo";

export default function WalletLesson() {
  return (
    <>
      <LessonHeader number={17} title="Wallet sign-in" oneLine="Signing a message proves you own a wallet. A reusable message lets anyone replay that proof." />

      <AttackFlow
        steps={[
          { icon: "wallet", text: "You sign 'Sign in to Blink' on a site that looks like Blink" },
          { icon: "attacker", text: "That site keeps your signature" },
          { icon: "key", text: "It replays the signature to the real Blink and logs in as you" },
        ]}
      />

      <Rule>The signed message names the domain and carries a one-time nonce from the server with a short expiry. The server checks all three.</Rule>

      <WalletDemo />

      <TryIt>
        <ol>
          <li>Broken side: sign in, then replay. The same signature works again and again.</li>
          <li>Fixed side: sign in, then replay. Rejected: the nonce was already used.</li>
          <li>Read the message the &quot;wallet&quot; shows. A real wallet shows it too: that domain line is your phishing check.</li>
        </ol>
      </TryIt>

      <Section title="Wallet safety rules the frontend must follow">
        <ul>
          <li>
            <b>Never ask for a seed phrase or private key.</b> No real app ever needs one. Any page that does is a scam, including
            &quot;support&quot; DMs.
          </li>
          <li>
            Use the standard message format (SIWS for Solana, SIWE / EIP-4361 for Ethereum) so wallets can show and check the domain
            for the user.
          </li>
          <li>
            After a valid signature, create a normal server session (lesson 14). Don&apos;t ask the user to sign on every page.
          </li>
          <li>
            For transactions: show amounts, token and destination in plain words before the wallet popup. Avoid blind signing
            (unreadable data blobs), and simulate the transaction to show what will change.
          </li>
          <li>
            Addresses: let users copy them, show the start and end clearly (<code>B3tz…bSqG</code>), and warn when a pasted address
            looks almost like one they used before: clipboard malware swaps addresses.
          </li>
        </ul>
      </Section>

      <CodeLocation
        files={[
          { path: "app/api/wallet/route.ts", what: "nonce issuing, signature check, the replay defence" },
          { path: "app/lessons/wallet/WalletDemo.tsx", what: "an Ed25519 'wallet' made with Web Crypto" },
        ]}
      />
    </>
  );
}
