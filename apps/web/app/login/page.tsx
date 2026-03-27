"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ApiError } from "@/lib/api";
import { dashboardPath, demoAccounts } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/components/layout/auth-provider";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [email, setEmail] = useState(demoAccounts[0].email);
  const [password, setPassword] = useState(demoAccounts[0].password);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  return (
    <main className="page-shell flex items-center justify-center">
      <div className="grid w-full max-w-6xl overflow-hidden rounded-[2rem] border border-civic-ink/10 bg-white shadow-panel lg:grid-cols-[0.95fr,1.05fr]">
        <section className="bg-civic-ink px-8 py-10 text-white md:px-10">
          <div className="eyebrow text-white/60">Municipal OS access</div>
          <h1 className="mt-4 font-display text-5xl font-semibold">
            Sign in to the operations network.
          </h1>
          <p className="mt-5 max-w-md text-sm leading-7 text-white/72">
            Use one of the seeded demo accounts or sign in with your own citizen credentials to continue.
          </p>
          <div className="mt-10 space-y-3">
            {demoAccounts.map((account) => (
              <button
                key={account.email}
                type="button"
                className="block w-full rounded-[1.5rem] border border-white/10 bg-white/8 px-5 py-5 text-left transition hover:-translate-y-0.5 hover:bg-white/12"
                onClick={() => {
                  setEmail(account.email);
                  setPassword(account.password);
                }}
              >
                <div className="font-semibold">{account.role}</div>
                <div className="mt-2 break-words text-sm text-white/70">{account.email}</div>
                <div className="mt-2 text-xs uppercase tracking-[0.16em] text-white/50">
                  {account.helper}
                </div>
              </button>
            ))}
          </div>
        </section>

        <section className="px-8 py-10 md:px-10">
          <div className="eyebrow">Authentication</div>
          <h2 className="section-title">Welcome back</h2>
          <form
            className="mt-8 space-y-4"
            onSubmit={async (event) => {
              event.preventDefault();
              setBusy(true);
              setError(null);

              try {
                const response = await login(email, password);
                router.push(dashboardPath(response.user.role));
              } catch (issue) {
                setError(
                  issue instanceof ApiError ? issue.message : "Unable to sign in right now.",
                );
              } finally {
                setBusy(false);
              }
            }}
          >
            <label className="block space-y-2 text-sm text-civic-slate">
              Email
              <input
                className="field"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                type="email"
              />
            </label>
            <label className="block space-y-2 text-sm text-civic-slate">
              Password
              <input
                className="field"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                type="password"
              />
            </label>
            {error ? (
              <div className="rounded-[1.25rem] bg-[#fde2e1] px-4 py-3 text-sm text-civic-rose">
                {error}
              </div>
            ) : null}
            <Button type="submit" fullWidth disabled={busy}>
              {busy ? "Signing in..." : "Sign in"}
            </Button>
          </form>
          <div className="mt-6 text-sm text-civic-slate">
            Need a resident account?{" "}
            <Link href="/register" className="font-semibold text-civic-sea">
              Register here
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
