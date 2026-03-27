"use client";

import { useState } from "react";
import { ApiError, apiFetch } from "@/lib/api";
import type { PublicTracking } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { RequestTimeline } from "@/components/dashboard/request-timeline";
import { formatDate } from "@/lib/utils";

export default function TrackPage() {
  const [requestCode, setRequestCode] = useState("");
  const [result, setResult] = useState<PublicTracking | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  return (
    <main className="page-shell">
      <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[0.7fr,1.3fr]">
        <section className="panel">
          <div className="eyebrow">Public tracking</div>
          <h1 className="mt-3 font-display text-4xl font-semibold text-civic-ink">
            Check request status by ID
          </h1>
          <p className="mt-4 text-sm leading-7 text-civic-slate">
            Residents can follow the progress of any submitted request using the generated tracking code.
          </p>
          <form
            className="mt-8 space-y-4"
            onSubmit={async (event) => {
              event.preventDefault();
              setBusy(true);
              setError(null);
              setResult(null);

              try {
                const response = await apiFetch<PublicTracking>(
                  `/api/public/requests/${requestCode.trim()}`,
                );
                setResult(response);
              } catch (issue) {
                setError(
                  issue instanceof ApiError
                    ? issue.message
                    : "Unable to find that request right now.",
                );
              } finally {
                setBusy(false);
              }
            }}
          >
            <input
              className="field"
              value={requestCode}
              onChange={(event) => setRequestCode(event.target.value.toUpperCase())}
              placeholder="MSR-20260326-1001"
            />
            <Button type="submit" disabled={busy || !requestCode.trim()}>
              {busy ? "Checking..." : "Track request"}
            </Button>
          </form>
          {error ? (
            <div className="mt-4 rounded-[1.25rem] bg-[#fde2e1] px-4 py-3 text-sm text-civic-rose">
              {error}
            </div>
          ) : null}
        </section>

        <section className="panel">
          {result ? (
            <div className="space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="eyebrow">{result.requestCode}</div>
                  <h2 className="mt-2 font-display text-3xl font-semibold text-civic-ink">
                    {result.title}
                  </h2>
                  <div className="mt-3 text-sm leading-7 text-civic-slate">
                    {result.description}
                  </div>
                </div>
                <div className="space-y-2">
                  <StatusBadge type="status" value={result.status} />
                  <StatusBadge type="priority" value={result.priority} />
                </div>
              </div>
              <RequestTimeline status={result.status} />
              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-[1.5rem] bg-civic-sand/60 p-5 text-sm text-civic-slate">
                  <div>
                    <span className="font-semibold text-civic-ink">Category:</span>{" "}
                    {result.categoryName}
                  </div>
                  <div className="mt-3">
                    <span className="font-semibold text-civic-ink">Department:</span>{" "}
                    {result.departmentName ?? "Pending assignment"}
                  </div>
                </div>
                <div className="rounded-[1.5rem] bg-white p-5 text-sm text-civic-slate">
                  <div>
                    <span className="font-semibold text-civic-ink">Submitted:</span>{" "}
                    {formatDate(result.submittedAt)}
                  </div>
                  <div className="mt-3">
                    <span className="font-semibold text-civic-ink">Resolved:</span>{" "}
                    {formatDate(result.resolvedAt)}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex min-h-[24rem] items-center justify-center text-center text-civic-slate">
              Enter a request code to view the public lifecycle, assigned department, and most recent status.
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
