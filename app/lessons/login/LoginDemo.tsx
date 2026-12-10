"use client";
/**
 * The same login form against the broken and the fixed endpoint.
 * "Brute force" fires 6 wrong passwords in a row, like a password-guessing script would.
 */
import { useState } from "react";
import { SideBySide } from "@/app/components/Lesson";

type Attempt = { status: number; message: string };

function LoginForm({ endpoint, label }: { endpoint: string; label: string }) {
  const [email, setEmail] = useState("noob@example.com");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [log, setLog] = useState<Attempt[]>([]);

  async function attempt(pw: string, mail = email) {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: mail, password: pw }),
    });
    const { message } = await res.json();
    setLog((prev) => [{ status: res.status, message }, ...prev].slice(0, 7));
  }

  async function bruteForce() {
    for (const guess of ["123456", "password", "qwerty", "letmein", "hunter2", "iloveyou"]) await attempt(guess);
  }

  return (
    <>
      {/* autoComplete tells password managers what each field is. Never block paste in password fields. */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void attempt(password);
        }}
      >
        <label htmlFor={`${label}-email`}>Email</label>
        <input id={`${label}-email`} type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} />
        <label htmlFor={`${label}-pw`}>Password</label>
        <div className="row">
          <input
            id={`${label}-pw`}
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="try a wrong one, then: correct-horse-battery-staple"
          />
          <button type="button" className="btn" onClick={() => setShowPassword((s) => !s)}>
            {showPassword ? "Hide" : "Show"}
          </button>
        </div>
        <div className="row">
          <button className="btn btn-primary">Log in</button>
          <button type="button" className="btn btn-red" onClick={bruteForce}>
            Brute force (6 guesses)
          </button>
          <button type="button" className="btn" onClick={() => attempt("whatever", "nobody@example.com")}>
            Probe unknown email
          </button>
        </div>
      </form>
      <ul className="log">
        {log.map((a, i) => (
          <li key={i}>
            <span className={a.status === 200 ? "badge badge-green" : "badge badge-red"}>{a.status}</span> {a.message}
          </li>
        ))}
      </ul>
    </>
  );
}

export function LoginDemo() {
  return (
    <SideBySide
      broken={
        <>
          <pre>{`if (!user) "No account with that email."\nif (pw !== user.password) "Wrong password."\n// no rate limit, plain-text passwords`}</pre>
          <LoginForm endpoint="/api/auth/login-unsafe" label="unsafe" />
        </>
      }
      fixed={
        <>
          <pre>{`zod-validate → rate-limit (5/min) →\nscrypt + timingSafeEqual →\n"Email or password is wrong." → new session`}</pre>
          <LoginForm endpoint="/api/auth/login-safe" label="safe" />
        </>
      }
    />
  );
}
