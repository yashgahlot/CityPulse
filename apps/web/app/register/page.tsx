"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ApiError } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/components/layout/auth-provider";

export default function RegisterPage() {
  const { register } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: "",
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <main className="page-shell flex items-center justify-center">
      <div className="panel w-full max-w-3xl">
        <div className="eyebrow">Citizen onboarding</div>
        <h1 className="mt-3 font-display text-4xl font-semibold text-civic-ink">
          Create your resident account
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-civic-slate">
          Resident accounts can submit service requests, add follow-up notes, and track routing progress without needing staff access.
        </p>
        <form
          className="mt-8 grid gap-4 md:grid-cols-2"
          onSubmit={async (event) => {
            event.preventDefault();
            setBusy(true);
            setError(null);

            try {
              await register(form);
              router.push("/citizen/dashboard");
            } catch (issue) {
              setError(
                issue instanceof ApiError
                  ? issue.message
                  : "Unable to create your account right now.",
              );
            } finally {
              setBusy(false);
            }
          }}
        >
          <label className="space-y-2 text-sm text-civic-slate">
            First name
            <input
              className="field"
              value={form.firstName}
              onChange={(event) =>
                setForm((current) => ({ ...current, firstName: event.target.value }))
              }
            />
          </label>
          <label className="space-y-2 text-sm text-civic-slate">
            Last name
            <input
              className="field"
              value={form.lastName}
              onChange={(event) =>
                setForm((current) => ({ ...current, lastName: event.target.value }))
              }
            />
          </label>
          <label className="space-y-2 text-sm text-civic-slate">
            Email
            <input
              className="field"
              value={form.email}
              type="email"
              onChange={(event) =>
                setForm((current) => ({ ...current, email: event.target.value }))
              }
            />
          </label>
          <label className="space-y-2 text-sm text-civic-slate">
            Phone
            <input
              className="field"
              value={form.phone}
              onChange={(event) =>
                setForm((current) => ({ ...current, phone: event.target.value }))
              }
            />
          </label>
          <label className="space-y-2 text-sm text-civic-slate md:col-span-2">
            Password
            <input
              className="field"
              value={form.password}
              type="password"
              onChange={(event) =>
                setForm((current) => ({ ...current, password: event.target.value }))
              }
            />
          </label>
          {error ? (
            <div className="rounded-[1.25rem] bg-[#fde2e1] px-4 py-3 text-sm text-civic-rose md:col-span-2">
              {error}
            </div>
          ) : null}
          <div className="md:col-span-2 flex flex-wrap gap-3">
            <Button type="submit" disabled={busy}>
              {busy ? "Creating account..." : "Create account"}
            </Button>
            <Link href="/login">
              <Button type="button" variant="secondary">
                Back to sign in
              </Button>
            </Link>
          </div>
        </form>
      </div>
    </main>
  );
}
