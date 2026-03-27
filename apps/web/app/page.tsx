"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { dashboardPath, demoAccounts, requestFlow } from "@/lib/constants";
import type { CatalogResponse, Category } from "@/lib/types";
import { useAuth } from "@/components/layout/auth-provider";

const fallbackCategories: Category[] = [
  {
    id: 1,
    slug: "pothole",
    name: "Pothole Repair",
    description: "Roadway potholes and asphalt failures",
    defaultPriority: "high",
    slaHours: 48,
    department: {
      id: 1,
      name: "Public Works",
      code: "PW",
    },
  },
  {
    id: 2,
    slug: "garbage",
    name: "Garbage Collection",
    description: "Missed pickups, overflow, and bulk waste issues",
    defaultPriority: "medium",
    slaHours: 72,
    department: {
      id: 2,
      name: "Sanitation",
      code: "SAN",
    },
  },
  {
    id: 3,
    slug: "water-leak",
    name: "Water Leak",
    description: "Water main breaks, hydrant leaks, and standing water",
    defaultPriority: "high",
    slaHours: 24,
    department: {
      id: 3,
      name: "Water Services",
      code: "WTR",
    },
  },
  {
    id: 4,
    slug: "streetlight",
    name: "Street Light Outage",
    description: "Darkened street lights and visibility problems",
    defaultPriority: "medium",
    slaHours: 96,
    department: {
      id: 5,
      name: "Traffic Engineering",
      code: "TRF",
    },
  },
  {
    id: 5,
    slug: "park-maintenance",
    name: "Park Maintenance",
    description: "Damaged equipment, debris, and landscape issues",
    defaultPriority: "low",
    slaHours: 120,
    department: {
      id: 4,
      name: "Parks & Recreation",
      code: "PRK",
    },
  },
];

const lifecycleSteps = [
  {
    label: "Resident intake",
    title: "Capture the issue once, with enough context to route it correctly.",
    description:
      "Citizens submit the problem, location, priority, and optional evidence through a public form that works on desktop and mobile.",
  },
  {
    label: "Routing engine",
    title: "Match category rules to the right department and staff workload.",
    description:
      "Each category maps to a municipal department, and the system can assign work to the least busy staff member in that queue.",
  },
  {
    label: "Field execution",
    title: "Keep the request moving with status changes, notes, and updates.",
    description:
      "Staff can progress requests through the lifecycle, attach operational comments, and maintain a clear history of each action.",
  },
  {
    label: "Administrative oversight",
    title: "Give administrators live visibility into performance and bottlenecks.",
    description:
      "Analytics and operational dashboards surface resolution time, request mix, department load, and open versus closed work.",
  },
];

const proofPoints = [
  {
    title: "Shared case record",
    detail:
      "Residents, service staff, supervisors, and administrators all work from one request record, reducing duplicate handling and inconsistent updates.",
  },
  {
    title: "Policy-aligned routing",
    detail:
      "Category rules map each submission to the correct department and create a controlled path to assignment, escalation, and follow-up.",
  },
  {
    title: "Audit and compliance history",
    detail:
      "Status changes, routing decisions, and user actions are timestamped in audit logs to support accountability, review, and defensible reporting.",
  },
  {
    title: "Executive and operational reporting",
    detail:
      "Operational dashboards surface backlog, SLA exposure, resolution performance, and departmental throughput for both daily management and leadership review.",
  },
];

const heroLabelClass =
  "inline-flex items-center rounded-full border border-white/16 bg-white/10 px-3 py-1.5 text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-white/92";

const sectionSurfaceClass =
  "rounded-[2rem] border border-civic-ink/8 bg-white/78 p-8 shadow-panel backdrop-blur-sm";

function formatStatValue(value?: number) {
  return typeof value === "number" ? String(value) : "--";
}

export default function HomePage() {
  const [catalog, setCatalog] = useState<CatalogResponse | null>(null);
  const [catalogError, setCatalogError] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    let active = true;

    const loadCatalog = async () => {
      try {
        const response = await apiFetch<CatalogResponse>("/api/public/catalog");
        if (!active) return;
        setCatalog(response);
        setCatalogError(false);
      } catch {
        if (!active) return;
        setCatalogError(true);
      }
    };

    void loadCatalog();

    return () => {
      active = false;
    };
  }, []);

  const primaryHref = user ? dashboardPath(user.role) : "/register";
  const primaryLabel = user ? "Open my workspace" : "Create citizen account";
  const routingCategories = (catalog?.categories?.length ? catalog.categories : fallbackCategories)
    .slice(0, 5);
  const averageSlaHours = routingCategories.length
    ? Math.round(
        routingCategories.reduce((sum, category) => sum + category.slaHours, 0) /
          routingCategories.length,
      )
    : 0;
  const departmentCount = new Set(routingCategories.map((category) => category.department.id))
    .size;

  const stats = [
    {
      label: "Total requests",
      value: formatStatValue(catalog?.stats.totalRequests),
      helper: "Centralized service records",
    },
    {
      label: "Open cases",
      value: formatStatValue(catalog?.stats.openRequests),
      helper: "Requests still in workflow",
    },
    {
      label: "Resolved this week",
      value: formatStatValue(catalog?.stats.resolvedThisWeek),
      helper: "Recently closed issues",
    },
  ];

  const heroHighlights = [
    {
      label: "Categories",
      value: routingCategories.length,
    },
    {
      label: "Departments",
      value: departmentCount,
    },
    {
      label: "Average SLA",
      value: `${averageSlaHours}h`,
    },
    {
      label: "Audit trail",
      value: "Live",
    },
  ];

  return (
    <main className="min-h-screen bg-[#f7f2e9] text-civic-ink">
      <section className="relative overflow-hidden bg-[linear-gradient(180deg,#11263c_0%,#16344c_52%,#1d5054_100%)] text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(117,207,191,0.16),transparent_24%),radial-gradient(circle_at_80%_16%,rgba(150,107,255,0.12),transparent_18%),radial-gradient(circle_at_bottom_right,rgba(233,172,87,0.14),transparent_20%)]" />
        <div className="absolute inset-0 opacity-30 [background-image:linear-gradient(rgba(255,255,255,0.07)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.07)_1px,transparent_1px)] [background-size:88px_88px]" />

        <div className="relative mx-auto max-w-[1560px] px-6 pb-20 pt-6 md:px-10 md:pb-24 lg:pt-8">
          <header className="home-reveal flex flex-wrap items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/10 text-sm font-semibold tracking-[0.22em] text-white">
                HM
              </div>
              <div>
                <div className={heroLabelClass}>
                  Municipal Service Operations
                </div>
                <div className="mt-1 font-display text-[1.9rem] font-semibold tracking-[-0.05em] text-white">
                  Harborview MOMS
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="hidden rounded-full border border-white/16 bg-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-white/88 md:block">
                Routing, audit trails, and live oversight
              </div>
              <nav className="flex flex-wrap items-center gap-2 text-sm text-white/80">
                <Link
                  href="/submit"
                  className="rounded-full px-4 py-2 transition hover:bg-white/10 hover:text-white"
                >
                  Submit
                </Link>
                <Link
                  href="/track"
                  className="rounded-full px-4 py-2 transition hover:bg-white/10 hover:text-white"
                >
                  Track
                </Link>
                <Link
                  href={user ? dashboardPath(user.role) : "/login"}
                  className="rounded-full px-4 py-2 transition hover:bg-white/10 hover:text-white"
                >
                  {user ? "Workspace" : "Sign in"}
                </Link>
              </nav>
            </div>
          </header>

          <div className="mt-16 grid gap-10 lg:mt-20 lg:grid-cols-[minmax(0,0.84fr)_minmax(420px,1.06fr)] lg:items-center">
            <div className="home-reveal" style={{ animationDelay: "90ms" }}>
              <div className={heroLabelClass}>Residents, staff, and administrators</div>
              <h1 className="mt-5 max-w-[11ch] font-display text-[clamp(3.4rem,6.6vw,6.4rem)] font-semibold leading-[0.92] tracking-[-0.06em] text-white">
                Every resident issue, routed into one operational system.
              </h1>
              <p className="mt-6 max-w-[38rem] text-base leading-8 text-white/80 md:text-lg">
                Built for civic operations, the platform captures public intake, applies routing
                rules, coordinates departmental execution, and keeps a complete audit history from
                submission through closure.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href={primaryHref}
                  className="inline-flex items-center justify-center rounded-full bg-white px-6 py-3 text-sm font-semibold text-[#102334] shadow-[0_14px_36px_rgba(12,22,34,0.16)] transition hover:-translate-y-0.5 hover:bg-[#f7f1e8]"
                >
                  {primaryLabel}
                </Link>
                <Link
                  href="/submit"
                  className="inline-flex items-center justify-center rounded-full border border-white/18 bg-white/8 px-6 py-3 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-white/14"
                >
                  Submit a request
                </Link>
                <Link
                  href="/track"
                  className="inline-flex items-center justify-center rounded-full px-4 py-3 text-sm font-medium text-white/75 transition hover:text-white"
                >
                  Track by request ID
                </Link>
              </div>

              <div className="mt-12 grid gap-6 border-t border-white/12 pt-7 sm:grid-cols-3">
                {stats.map((item) => (
                  <div key={item.label}>
                    <div className="text-[0.72rem] uppercase tracking-[0.18em] text-white/56">
                      {item.label}
                    </div>
                    <div className="mt-3 text-[2.8rem] font-semibold tracking-[-0.05em] text-white">
                      {item.value}
                    </div>
                    <div className="mt-2 max-w-[18ch] text-sm leading-6 text-white/62">
                      {item.helper}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div
              className="home-reveal relative overflow-hidden rounded-[2.25rem] border border-white/12 bg-[linear-gradient(180deg,rgba(255,255,255,0.13),rgba(255,255,255,0.05))] p-6 shadow-[0_40px_120px_rgba(10,18,32,0.28)] backdrop-blur-md md:p-7"
              style={{ animationDelay: "180ms" }}
            >
              <div className="absolute -right-12 top-10 h-44 w-44 rounded-full bg-[#73c8be]/18 blur-3xl" />
              <div className="absolute -left-8 bottom-12 h-36 w-36 rounded-full bg-[#efb46d]/16 blur-3xl" />

              <div className="relative">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className={heroLabelClass}>Operations canvas</div>
                    <h2 className="mt-3 max-w-[16ch] text-[1.95rem] font-semibold leading-tight tracking-[-0.04em] text-white">
                      Requests arrive with ownership, service targets, and a visible next action.
                    </h2>
                    <p className="mt-3 max-w-[38ch] text-sm leading-7 text-white/66">
                      Rules-based routing places each submission into the correct department before
                      it becomes hidden backlog.
                    </p>
                  </div>
                  <div className="rounded-full border border-white/16 bg-white/10 px-3 py-2 text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-white/88">
                    {catalogError ? "Fallback preview" : "Live public catalog"}
                  </div>
                </div>

                <div className="mt-6 rounded-[1.7rem] border border-white/12 bg-[#10263a]/68 p-5 backdrop-blur-md">
                  <div className="grid gap-3 sm:grid-cols-2">
                    {heroHighlights.map((item) => (
                      <div
                        key={item.label}
                        className="rounded-[1.2rem] border border-white/10 bg-white/[0.06] px-4 py-4"
                      >
                        <div className="text-[0.68rem] uppercase tracking-[0.16em] text-white/54">
                          {item.label}
                        </div>
                        <div className="mt-2 text-2xl font-semibold tracking-[-0.04em] text-white">
                          {item.value}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-5 space-y-3">
                    {routingCategories.map((category, index) => (
                      <div
                        key={category.id}
                        className="grid gap-4 rounded-[1.35rem] border border-white/10 bg-white/[0.05] px-4 py-4 transition duration-300 hover:-translate-y-0.5 hover:bg-white/[0.08] md:grid-cols-[42px,minmax(0,1fr),140px] md:items-center"
                      >
                        <div className="text-base font-semibold tracking-[-0.04em] text-white/86">
                          0{index + 1}
                        </div>
                        <div className="min-w-0">
                          <div className="text-base font-semibold text-white">{category.name}</div>
                          <div className="mt-1 break-words text-sm leading-6 text-white/64">
                            {category.description}
                          </div>
                        </div>
                        <div className="min-w-0 text-left text-sm text-white/78 md:text-right">
                          <div className="break-words font-medium text-white/86">
                            {category.department.name}
                          </div>
                          <div className="mt-1 text-[0.72rem] uppercase tracking-[0.16em] text-white/54">
                            SLA {category.slaHours}h
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-5 grid gap-5 border-t border-white/10 pt-5 lg:grid-cols-[minmax(0,1fr),220px]">
                    <div>
                      <div className={heroLabelClass}>Demo access</div>
                      <div className="mt-3 space-y-2">
                        {demoAccounts.map((account) => (
                          <div
                            key={account.email}
                            className="rounded-[1.15rem] border border-white/10 bg-white/[0.05] px-4 py-3"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-3">
                              <div className="text-sm font-semibold text-white">{account.role}</div>
                              <div className="text-[0.68rem] uppercase tracking-[0.16em] text-white/54">
                                {account.password}
                              </div>
                            </div>
                            <div className="mt-2 break-words text-sm text-white/68">
                              {account.email}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className={heroLabelClass}>Workflow</div>
                      <ol className="mt-3 space-y-2">
                        {requestFlow.map((status, index) => (
                          <li
                            key={status}
                            className="flex items-center gap-3 rounded-[1.15rem] border border-white/10 bg-white/[0.05] px-4 py-3"
                          >
                            <div className="flex h-8 w-8 items-center justify-center rounded-full border border-white/16 bg-white/[0.08] text-[0.72rem] font-semibold text-white/82">
                              0{index + 1}
                            </div>
                            <div className="text-sm font-medium capitalize text-white/84">
                              {status.replaceAll("_", " ")}
                            </div>
                          </li>
                        ))}
                      </ol>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1560px] px-6 pb-10 pt-16 md:px-10">
        <div className="grid items-start gap-10 lg:grid-cols-[0.9fr,1.1fr]">
          <div>
            <div className="eyebrow">Operational lifecycle</div>
            <h2 className="mt-3 max-w-[15ch] font-display text-[clamp(2.2rem,4vw,3.5rem)] font-semibold leading-tight tracking-[-0.05em] text-civic-ink">
              A request moves with context, ownership, and accountability.
            </h2>
            <p className="mt-4 max-w-[46ch] text-sm leading-7 text-civic-slate">
              The system is designed for service operations, not just form collection. Every stage
              preserves the request context, the assigned owner, and the decision history needed to
              keep departments aligned.
            </p>

            <div className="mt-10 space-y-6">
              {lifecycleSteps.map((step, index) => (
                <div
                  key={step.label}
                  className="grid gap-4 border-t border-civic-ink/8 pt-6 first:border-t-0 first:pt-0 sm:grid-cols-[84px,1fr]"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-civic-ink text-sm font-semibold text-white shadow-[0_12px_24px_rgba(16,35,52,0.16)]">
                      0{index + 1}
                    </div>
                  </div>
                  <div className="min-w-0">
                    <div className="text-[0.72rem] uppercase tracking-[0.18em] text-civic-slate">
                      {step.label}
                    </div>
                    <div className="mt-2 text-xl font-semibold leading-tight text-civic-ink">
                      {step.title}
                    </div>
                    <p className="mt-3 max-w-[54ch] text-sm leading-7 text-civic-slate">
                      {step.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className={`${sectionSurfaceClass} bg-[#fffaf0]`}>
            <div className="eyebrow">Operational capability</div>
            <h2 className="mt-3 max-w-[18ch] font-display text-[clamp(2.2rem,4vw,3.35rem)] font-semibold leading-tight tracking-[-0.05em] text-civic-ink">
              Procurement-grade controls for municipal service delivery and citywide oversight.
            </h2>
            <p className="mt-4 max-w-[48rem] text-sm leading-7 text-civic-slate">
              Purpose-built for local government operations, the platform combines public intake,
              policy-based routing, staff execution, audit history, and performance reporting on top
              of a shared request lifecycle.
            </p>

            <div className="mt-8 divide-y divide-civic-ink/8">
              {proofPoints.map((point, index) => (
                <article
                  key={point.title}
                  className="grid gap-4 py-5 first:pt-0 last:pb-0 sm:grid-cols-[84px,1fr]"
                >
                  <div className="text-[0.72rem] uppercase tracking-[0.18em] text-civic-slate">
                    0{index + 1}
                  </div>
                  <div>
                    <div className="text-xl font-semibold leading-tight text-civic-ink">
                      {point.title}
                    </div>
                    <p className="mt-3 max-w-[48ch] text-sm leading-7 text-civic-slate">
                      {point.detail}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1560px] px-6 pb-16 md:px-10">
        <div className="relative overflow-hidden rounded-[2.25rem] bg-[linear-gradient(180deg,#0f2235_0%,#142e44_100%)] px-8 py-8 text-white shadow-[0_30px_90px_rgba(13,27,43,0.18)] md:px-10">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(115,200,190,0.16),transparent_24%),radial-gradient(circle_at_bottom_left,rgba(239,180,109,0.14),transparent_20%)]" />
          <div className="relative grid gap-6 lg:grid-cols-[1.1fr,auto] lg:items-center">
            <div>
              <div className="eyebrow text-white/52">Get started</div>
              <h2 className="mt-3 max-w-[22ch] font-display text-4xl font-semibold leading-tight tracking-[-0.05em] text-white">
                Explore the citizen portal, the staff queue, or the admin workspace from one shared system.
              </h2>
              <p className="mt-4 max-w-[50rem] text-sm leading-7 text-white/70">
                Public submissions, department workflows, and oversight metrics all run on the same
                request lifecycle and audit history.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/submit"
                className="inline-flex items-center justify-center rounded-full bg-white px-6 py-3 text-sm font-semibold text-civic-ink transition hover:-translate-y-0.5 hover:bg-[#f7f1e8]"
              >
                Submit a request
              </Link>
              <Link
                href={user ? dashboardPath(user.role) : "/login"}
                className="inline-flex items-center justify-center rounded-full border border-white/16 bg-white/6 px-6 py-3 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-white/12"
              >
                {user ? "Open workspace" : "Sign in to dashboard"}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
