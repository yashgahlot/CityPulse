"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { dashboardPath } from "@/lib/constants";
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

const featureCards = [
  {
    label: "Resident intake",
    title: "Capture service requests in a structured public workflow.",
    description:
      "Residents can submit issues with category, location, priority, and supporting evidence in a format staff can act on immediately.",
  },
  {
    label: "Rules-based routing",
    title: "Route work to the right department from the start.",
    description:
      "Category rules, ownership mapping, and assignment logic reduce manual triage and keep requests from stalling between teams.",
  },
  {
    label: "Operational execution",
    title: "Give staff one place to manage active work.",
    description:
      "Status transitions, field notes, comments, and resolution updates remain attached to the same request record from assignment through closure.",
  },
  {
    label: "Oversight analytics",
    title: "Monitor service performance while work is in motion.",
    description:
      "Leadership can track backlog, resolution pace, category demand, departmental load, and open-versus-closed volume in real time.",
  },
  {
    label: "Audit history",
    title: "Maintain a visible and reviewable decision trail.",
    description:
      "Assignments, status changes, and user actions are written to an audit history that supports accountability, review, and internal controls.",
  },
  {
    label: "Role-aware product",
    title: "Support residents, staff, and administrators in one system.",
    description:
      "Residents submit and track requests, staff manage delivery, and administrators oversee operations without relying on separate tools.",
  },
];

function formatStatValue(value?: number) {
  return typeof value === "number" ? String(value) : "--";
}

export default function HomePage() {
  const [catalog, setCatalog] = useState<CatalogResponse | null>(null);
  const { user } = useAuth();

  useEffect(() => {
    let active = true;

    const loadCatalog = async () => {
      try {
        const response = await apiFetch<CatalogResponse>("/api/public/catalog");
        if (!active) return;
        setCatalog(response);
      } catch {
        if (!active) return;
        setCatalog(null);
      }
    };

    void loadCatalog();

    return () => {
      active = false;
    };
  }, []);

  const categories = catalog?.categories?.length ? catalog.categories : fallbackCategories;
  const primaryHref = user ? dashboardPath(user.role) : "/register";
  const primaryLabel = user ? "Open workspace" : "Get started";
  const secondaryHref = !user || user.role === "citizen" ? "/submit" : "/track";
  const secondaryLabel = !user || user.role === "citizen"
    ? "Submit a request"
    : "Track a request";
  const departmentCount = new Set(categories.map((category) => category.department.id)).size;
  const averageSlaHours = Math.round(
    categories.reduce((sum, category) => sum + category.slaHours, 0) / categories.length,
  );

  const heroStats = [
    {
      label: "Requests tracked",
      value: formatStatValue(catalog?.stats.totalRequests),
      helper: "Centralized service records",
    },
    {
      label: "Departments",
      value: departmentCount,
      helper: "Coordinated service teams",
    },
    {
      label: "Average SLA",
      value: `${averageSlaHours}h`,
      helper: "Configured response target",
    },
  ];

  return (
    <main className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      <div className="absolute inset-x-0 top-0 -z-10 h-[34rem] bg-[radial-gradient(circle_at_top,rgba(14,165,164,0.16),transparent_58%)]" />

      <header className="border-b border-slate-200/80">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6 sm:py-6">
          <Link href="/" className="flex items-center">
            <Image
              src="/citypulse-logo-cropped.png"
              alt="CityPulse"
              width={980}
              height={360}
              priority
              className="h-10 w-auto object-contain sm:h-12 md:h-14"
            />
          </Link>

          <nav className="hidden items-center gap-8 text-sm text-slate-600 md:flex">
            <a href="#features" className="transition hover:text-[#0F172A]">
              Capabilities
            </a>
            <a href="#platform" className="transition hover:text-[#0F172A]">
              Platform
            </a>
            <a href="#cta" className="transition hover:text-[#0F172A]">
              Get started
            </a>
          </nav>

          <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:gap-3">
            <Link
              href="/login"
              className="rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-[#0F172A] sm:px-4"
            >
              Sign in
            </Link>
            <Link
              href={primaryHref}
              className="rounded-xl bg-[#0F172A] px-4 py-2.5 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-[#1E293B]"
            >
              {primaryLabel}
            </Link>
          </div>
        </div>
      </header>

      <section className="px-4 py-16 sm:px-6 sm:py-20 md:py-32">
        <div className="mx-auto flex max-w-6xl flex-col items-center text-center">
          <div className="inline-flex items-center rounded-full border border-[#0EA5A4]/15 bg-[#0EA5A4]/8 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#0EA5A4]">
            Municipal service operations
          </div>

          <h1 className="mt-6 max-w-4xl text-4xl font-semibold tracking-tight text-[#0F172A] sm:mt-8 sm:text-5xl md:text-6xl">
            A clearer system for municipal service delivery.
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-7 text-slate-500 sm:mt-6 sm:text-lg sm:leading-8">
            CityPulse connects public intake, routing, field execution, and performance
            oversight in one shared operational workflow.
          </p>

          <div className="mt-8 flex w-full flex-col items-stretch justify-center gap-3 sm:mt-10 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
            <Link
              href={primaryHref}
              className="rounded-xl bg-[#0EA5A4] px-6 py-3 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-[#0B8F8E]"
            >
              {primaryLabel}
            </Link>
            <Link
              href={secondaryHref}
              className="rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-[#0F172A] transition hover:-translate-y-0.5 hover:border-slate-300 hover:bg-slate-50"
            >
              {secondaryLabel}
            </Link>
          </div>

          <div className="mt-12 w-full overflow-hidden rounded-[1.6rem] border border-slate-200 bg-white shadow-[0_28px_90px_rgba(15,23,42,0.08)] sm:mt-16 sm:rounded-[2rem]">
            <div className="relative aspect-[4/3] w-full sm:aspect-[16/8] md:aspect-[16/7]">
              <Image
                src="/citypulse-city-illustration.png"
                alt="Illustrated view of CityPulse coordinating municipal service requests across the city"
                fill
                priority
                className="object-cover object-bottom"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-white/45 via-transparent to-transparent" />
            </div>
          </div>

          <div className="mt-8 grid w-full gap-5 border-t border-slate-200 pt-6 text-left sm:mt-10 sm:gap-8 sm:pt-8 md:grid-cols-3 md:gap-10">
            {heroStats.map((item) => (
              <div
                key={item.label}
                className="min-w-0 border-b border-slate-200 pb-5 last:border-b-0 last:pb-0 md:border-b-0 md:pb-0 md:border-l md:border-slate-200 md:pl-10 first:md:border-l-0 first:md:pl-0"
              >
                <div className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                  {item.label}
                </div>
                <div className="mt-3 text-4xl font-semibold tracking-tight text-[#0F172A]">
                  {item.value}
                </div>
                <div className="mt-2 text-sm leading-6 text-slate-500">{item.helper}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="platform" className="px-4 pb-16 sm:px-6 sm:pb-20 md:pb-32">
        <div className="mx-auto max-w-6xl">
          <div className="rounded-[1.6rem] border border-slate-200 bg-white p-5 shadow-[0_24px_80px_rgba(15,23,42,0.06)] sm:rounded-[2rem] sm:p-8 md:p-10">
            <div className="grid gap-10 lg:grid-cols-[1.1fr,0.9fr] lg:items-center">
              <div>
                <div className="text-sm font-semibold uppercase tracking-[0.18em] text-[#0EA5A4]">
                  Platform overview
                </div>
                <h2 className="mt-4 max-w-2xl text-3xl font-semibold tracking-tight text-[#0F172A] sm:text-4xl">
                  Coordinate intake, routing, and follow-through in one system.
                </h2>
                <p className="mt-5 max-w-2xl text-base leading-8 text-slate-500">
                  CityPulse keeps every request connected to ownership, service levels, and a
                  complete activity record so teams can respond faster and leaders can see where
                  service delivery is slowing down.
                </p>
              </div>

              <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-1">
                {categories.slice(0, 3).map((category) => (
                  <div
                    key={category.id}
                    className="rounded-2xl border border-slate-200 bg-slate-50 p-5"
                  >
                    <div className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                      {category.department.name}
                    </div>
                    <div className="mt-3 text-lg font-semibold tracking-tight text-[#0F172A]">
                      {category.name}
                    </div>
                    <div className="mt-2 text-sm leading-6 text-slate-500">
                      {category.description}
                    </div>
                    <div className="mt-4 text-sm font-medium text-[#0EA5A4]">
                      SLA {category.slaHours} hours
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="px-4 py-16 sm:px-6 sm:py-20 md:py-32">
        <div className="mx-auto max-w-6xl">
          <div className="max-w-2xl">
            <div className="text-sm font-semibold uppercase tracking-[0.18em] text-[#0EA5A4]">
              Core capabilities
            </div>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight text-[#0F172A] sm:text-4xl">
              Designed for the full municipal service lifecycle.
            </h2>
            <p className="mt-5 text-base leading-8 text-slate-500">
              Public intake, staff execution, role-based access, and reporting all work from the
              same request record, giving residents visibility and internal teams a dependable
              operating picture.
            </p>
          </div>

          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {featureCards.map((feature) => (
              <article
                key={feature.title}
                className="group rounded-2xl border border-slate-200 bg-white p-7 shadow-[0_18px_50px_rgba(15,23,42,0.05)] transition duration-300 hover:-translate-y-1 hover:border-[#0EA5A4]/30"
              >
                <div className="h-1 w-12 rounded-full bg-[#0EA5A4]" />
                <div className="mt-6 text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                  {feature.label}
                </div>
                <h3 className="mt-3 text-2xl font-semibold tracking-tight text-[#0F172A]">
                  {feature.title}
                </h3>
                <p className="mt-4 text-sm leading-7 text-slate-500">
                  {feature.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="cta" className="px-4 py-16 sm:px-6 sm:py-20 md:py-32">
        <div className="mx-auto max-w-6xl">
          <div className="rounded-[1.6rem] border border-slate-200 bg-[#0F172A] px-5 py-12 text-center text-white shadow-[0_28px_90px_rgba(15,23,42,0.16)] sm:rounded-[2rem] sm:px-8 sm:py-16 md:px-12">
            <div className="mx-auto max-w-3xl">
              <div className="text-sm font-semibold uppercase tracking-[0.18em] text-[#5EEAD4]">
                Deployment-ready foundation
              </div>
              <h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl md:text-5xl">
                Modernize service delivery without adding operational complexity.
              </h2>
              <p className="mt-6 text-base leading-8 text-slate-300">
                Launch CityPulse with a public request portal, policy-based routing, staff work
                management, and leadership reporting in a single system of record.
              </p>

              <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:mt-10 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
                <Link
                  href={primaryHref}
                  className="rounded-xl bg-[#0EA5A4] px-6 py-3 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-[#0B8F8E]"
                >
                  Open CityPulse
                </Link>
                <Link
                  href="/track"
                  className="rounded-xl border border-white/12 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-white/10"
                >
                  Track a request
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
