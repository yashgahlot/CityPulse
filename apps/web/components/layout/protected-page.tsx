"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import type { UserRole } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { useAuth } from "./auth-provider";

export function ProtectedPage({
  allowedRoles,
  children,
}: {
  allowedRoles: UserRole[];
  children: ReactNode;
}) {
  const { isReady, user } = useAuth();

  if (!isReady) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-civic-slate">
        Loading workspace…
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto flex min-h-[70vh] max-w-2xl items-center justify-center px-6">
        <div className="panel text-center">
          <div className="eyebrow">Authentication required</div>
          <h1 className="mt-3 font-display text-4xl font-semibold text-civic-ink">
            Sign in to continue
          </h1>
          <p className="mt-4 text-sm leading-7 text-civic-slate">
            This workspace is role-aware, so we need your account to load the right request queue and permissions.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href="/login">
              <Button>Sign in</Button>
            </Link>
            <Link href="/register">
              <Button variant="secondary">Create citizen account</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!allowedRoles.includes(user.role)) {
    return (
      <div className="mx-auto flex min-h-[70vh] max-w-2xl items-center justify-center px-6">
        <div className="panel text-center">
          <div className="eyebrow">Access limited</div>
          <h1 className="mt-3 font-display text-4xl font-semibold text-civic-ink">
            This page is not assigned to your role
          </h1>
          <p className="mt-4 text-sm leading-7 text-civic-slate">
            Your account is signed in correctly, but the current screen is reserved for a different municipal role.
          </p>
          <div className="mt-6">
            <Link href="/">
              <Button variant="secondary">Return to portal</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
