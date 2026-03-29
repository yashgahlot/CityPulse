"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { dashboardPath } from "@/lib/constants";
import { initials } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useAuth } from "./auth-provider";

type DashboardShellProps = {
  title: string;
  subtitle: string;
  children: ReactNode;
};

const navByRole = {
  citizen: [
    { href: "/submit", label: "Submit" },
    { href: "/citizen/dashboard", label: "My Requests" },
    { href: "/track", label: "Track" },
  ],
  staff: [
    { href: "/staff/dashboard", label: "Assignments" },
    { href: "/track", label: "Track" },
    { href: "/", label: "Public Portal" },
  ],
  admin: [
    { href: "/admin/dashboard", label: "Analytics" },
    { href: "/track", label: "Track" },
    { href: "/", label: "Public Portal" },
  ],
} as const;

export function DashboardShell({
  title,
  subtitle,
  children,
}: DashboardShellProps) {
  const pathname = usePathname();
  const { logout, user } = useAuth();

  if (!user) return null;

  return (
    <div className="min-h-screen overflow-x-hidden bg-[linear-gradient(180deg,#fcfaf6_0%,#f4eee4_100%)]">
      <div className="mx-auto grid min-h-screen max-w-[1700px] lg:grid-cols-[280px,1fr]">
        <aside className="relative overflow-hidden border-b border-civic-ink/10 bg-[linear-gradient(180deg,#0d2135_0%,#11283e_48%,#14344d_100%)] px-4 py-5 text-white sm:px-6 sm:py-6 lg:border-b-0 lg:border-r lg:border-white/8 lg:px-6 lg:py-8">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(94,208,190,0.18),transparent_28%),radial-gradient(circle_at_bottom_right,rgba(255,255,255,0.08),transparent_32%)]" />
          <div className="relative z-10">
            <Link href={dashboardPath(user.role)} className="block">
              <div className="text-xs uppercase tracking-[0.18em] text-white/56">
                Municipal OS
              </div>
              <div className="mt-2 font-display text-[1.8rem] font-semibold leading-[1.02] tracking-[-0.04em] sm:text-[1.95rem] lg:mt-3 lg:text-[2.2rem]">
                CityPulse
              </div>
              <div className="mt-2 max-w-md text-sm leading-6 text-white/68 lg:mt-3 lg:max-w-xs">
                Internal coordination for resident issues, field operations, and citywide oversight.
              </div>
            </Link>
            <nav className="mt-6 grid grid-cols-3 gap-2 lg:mt-10 lg:block lg:space-y-2">
              {navByRole[user.role].map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`block rounded-full px-4 py-3 text-sm transition ${
                    pathname === item.href
                      ? "bg-white text-civic-ink shadow-[0_14px_28px_rgba(6,16,26,0.22)]"
                      : "text-white/76 hover:bg-white/10 hover:text-white"
                  } text-center lg:text-left`}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
            <div className="mt-6 rounded-[1.6rem] border border-white/12 bg-white/8 p-4 backdrop-blur-sm sm:p-5 lg:mt-10">
              <div className="text-xs uppercase tracking-[0.16em] text-white/56">Signed in</div>
              <div className="mt-3 flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/14 font-semibold">
                  {initials(`${user.firstName} ${user.lastName}`)}
                </div>
                <div className="min-w-0">
                  <div className="font-semibold">
                    {user.firstName} {user.lastName}
                  </div>
                  <div className="break-words text-sm text-white/70">
                    {user.role}
                    {user.departmentName ? ` · ${user.departmentName}` : ""}
                  </div>
                </div>
              </div>
              <Button
                variant="secondary"
                fullWidth
                className="mt-4 bg-white text-civic-ink hover:bg-civic-sand"
                onClick={logout}
              >
                Sign out
              </Button>
            </div>
          </div>
        </aside>

        <main className="relative min-w-0 overflow-hidden px-4 py-5 sm:px-5 sm:py-6 md:px-8 lg:px-12 lg:py-8">
          <div className="absolute inset-x-0 top-0 h-64 bg-[radial-gradient(circle_at_top,rgba(111,171,212,0.08),transparent_62%)]" />
          <header className="relative mb-8 flex flex-col gap-3 border-b border-civic-ink/10 pb-6 md:mb-10 md:flex-row md:items-end md:justify-between md:pb-8">
            <div>
              <div className="eyebrow">Workspace</div>
              <h1 className="mt-2 font-display text-[clamp(2rem,8vw,3.35rem)] font-semibold tracking-[-0.05em] text-civic-ink">
                {title}
              </h1>
              <p className="mt-3 max-w-3xl text-sm leading-6 text-civic-slate md:leading-7">
                {subtitle}
              </p>
            </div>
          </header>
          <div className="relative space-y-8">{children}</div>
        </main>
      </div>
    </div>
  );
}
