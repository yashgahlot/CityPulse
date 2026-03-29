"use client";

import { useCallback, useDeferredValue, useEffect, useState } from "react";
import { ApiError, apiFetch } from "@/lib/api";
import { mergeSelectedRequest } from "@/lib/request-selection";
import type {
  NotificationItem,
  RequestListResponse,
  ServiceRequest,
} from "@/lib/types";
import { ProtectedPage } from "@/components/layout/protected-page";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { useAuth } from "@/components/layout/auth-provider";
import { MetricBand } from "@/components/dashboard/metric-band";
import { NotificationPanel } from "@/components/dashboard/notification-panel";
import { RequestDetailPanel } from "@/components/requests/request-detail-panel";
import { RequestTable } from "@/components/requests/request-table";

export default function CitizenDashboardPage() {
  const { token } = useAuth();
  const [search, setSearch] = useState("");
  const deferredSearch = useDeferredValue(search);
  const [status, setStatus] = useState("");
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [selected, setSelected] = useState<ServiceRequest | null>(null);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadRequests = useCallback(async () => {
    if (!token) return;
    setBusy(true);
    setError(null);

    try {
      const query = new URLSearchParams();
      if (deferredSearch) query.set("search", deferredSearch);
      if (status) query.set("status", status);
      const [requestResponse, notificationResponse] = await Promise.all([
        apiFetch<RequestListResponse>(`/api/requests?${query.toString()}`, { token }),
        apiFetch<{ data: NotificationItem[] }>("/api/notifications", { token }),
      ]);

      setRequests(requestResponse.data);
      setNotifications(notificationResponse.data);
      const firstRequest = requestResponse.data[0] ?? null;
      setSelected((current) =>
        mergeSelectedRequest(
          current,
          requestResponse.data.find((entry) => entry.id === current?.id) ?? firstRequest,
        ),
      );
    } catch (issue) {
      setError(
        issue instanceof ApiError ? issue.message : "Unable to load your dashboard.",
      );
    } finally {
      setBusy(false);
    }
  }, [deferredSearch, status, token]);

  const loadRequestDetail = useCallback(async (requestId: number) => {
    if (!token) return;
    const response = await apiFetch<ServiceRequest>(`/api/requests/${requestId}`, { token });
    setSelected(response);
  }, [token]);

  useEffect(() => {
    void loadRequests();
  }, [loadRequests]);

  return (
    <ProtectedPage allowedRoles={["citizen"]}>
      <DashboardShell
        title="Resident Dashboard"
        subtitle="Track your submitted issues, see department routing, and add follow-up context without needing to call city staff."
      >
        <MetricBand
          items={[
            {
              label: "Active requests",
              value: requests.filter((item) => item.status !== "closed").length,
              helper: "Still moving through the lifecycle",
            },
            {
              label: "Resolved",
              value: requests.filter((item) => item.status === "resolved").length,
              helper: "Awaiting final closure or already fixed",
            },
            {
              label: "Unread notifications",
              value: notifications.filter((item) => !item.isRead).length,
              helper: "Recent status or note changes",
            },
            {
              label: "Latest request",
              value: requests[0]?.requestCode ?? "None",
              helper: "Most recently updated case",
            },
          ]}
        />

        <div className="grid min-w-0 gap-8 xl:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)]">
          <section className="panel min-w-0 space-y-5">
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <div>
                <div className="eyebrow">My request queue</div>
                <h2 className="section-title">Resident cases</h2>
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                <input
                  className="field"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search request, address, or code"
                />
                <select
                  className="field"
                  value={status}
                  onChange={(event) => setStatus(event.target.value)}
                >
                  <option value="">All statuses</option>
                  <option value="submitted">Submitted</option>
                  <option value="assigned">Assigned</option>
                  <option value="in_progress">In progress</option>
                  <option value="resolved">Resolved</option>
                  <option value="closed">Closed</option>
                </select>
              </div>
            </div>
            {error ? (
              <div className="rounded-[1.25rem] bg-[#fde2e1] px-4 py-3 text-sm text-civic-rose">
                {error}
              </div>
            ) : null}
            <RequestTable
              requests={requests}
              selectedId={selected?.id}
              onSelect={(request) => {
                setSelected((current) => mergeSelectedRequest(current, request));
                void loadRequestDetail(request.id);
              }}
              showDepartment={true}
            />
          </section>

          <RequestDetailPanel
            request={selected}
            role="citizen"
            busy={busy}
            onComment={async ({ body, image }) => {
              if (!token || !selected) return;
              const payload = new FormData();
              payload.append("body", body);
              if (image) payload.append("image", image);
              await apiFetch(`/api/requests/${selected.id}/comments`, {
                method: "POST",
                body: payload,
                token,
              });
              await Promise.all([loadRequestDetail(selected.id), loadRequests()]);
            }}
          />
        </div>

        <NotificationPanel
          notifications={notifications}
          onMarkRead={async (id) => {
            if (!token) return;
            await apiFetch(`/api/notifications/${id}/read`, {
              method: "PATCH",
              token,
            });
            await loadRequests();
          }}
        />
      </DashboardShell>
    </ProtectedPage>
  );
}
