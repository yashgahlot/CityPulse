"use client";

import { useCallback, useDeferredValue, useEffect, useState } from "react";
import { ApiError, apiFetch } from "@/lib/api";
import { mergeSelectedRequest } from "@/lib/request-selection";
import type {
  NotificationItem,
  RequestListResponse,
  RequestStatus,
  ServiceRequest,
} from "@/lib/types";
import { ProtectedPage } from "@/components/layout/protected-page";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { useAuth } from "@/components/layout/auth-provider";
import { MetricBand } from "@/components/dashboard/metric-band";
import { NotificationPanel } from "@/components/dashboard/notification-panel";
import { RequestDetailPanel } from "@/components/requests/request-detail-panel";
import { RequestTable } from "@/components/requests/request-table";

export default function StaffDashboardPage() {
  const { token } = useAuth();
  const [search, setSearch] = useState("");
  const deferredSearch = useDeferredValue(search);
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [selected, setSelected] = useState<ServiceRequest | null>(null);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    if (!token) return;
    setBusy(true);
    setError(null);

    try {
      const query = new URLSearchParams();
      if (deferredSearch) query.set("search", deferredSearch);
      if (status) query.set("status", status);
      if (priority) query.set("priority", priority);
      const [requestResponse, notificationResponse] = await Promise.all([
        apiFetch<RequestListResponse>(`/api/requests?${query.toString()}`, { token }),
        apiFetch<{ data: NotificationItem[] }>("/api/notifications", { token }),
      ]);
      setRequests(requestResponse.data);
      setNotifications(notificationResponse.data);
      setSelected((current) =>
        mergeSelectedRequest(
          current,
          requestResponse.data.find((entry) => entry.id === current?.id) ??
            requestResponse.data[0] ??
            null,
        ),
      );
    } catch (issue) {
      setError(
        issue instanceof ApiError ? issue.message : "Unable to load the staff queue.",
      );
    } finally {
      setBusy(false);
    }
  }, [deferredSearch, priority, status, token]);

  const loadRequestDetail = useCallback(async (requestId: number) => {
    if (!token) return;
    const response = await apiFetch<ServiceRequest>(`/api/requests/${requestId}`, { token });
    setSelected(response);
  }, [token]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const activeRequests = requests.filter((request) => request.status !== "closed");
  const urgentRequests = requests.filter((request) => request.priority === "high");

  return (
    <ProtectedPage allowedRoles={["staff"]}>
      <DashboardShell
        title="Staff Operations Desk"
        subtitle="Work the department queue, move requests through the lifecycle, and keep a clean field log for every municipal issue."
      >
        <MetricBand
          items={[
            {
              label: "Active queue",
              value: activeRequests.length,
              helper: "Open or recently resolved requests",
            },
            {
              label: "Urgent cases",
              value: urgentRequests.length,
              helper: "High-priority items requiring fast action",
            },
            {
              label: "Unread notifications",
              value: notifications.filter((item) => !item.isRead).length,
              helper: "Assignment and status change alerts",
            },
            {
              label: "Resolved today",
              value: requests.filter(
                (item) =>
                  item.status === "resolved" &&
                  item.resolvedAt?.slice(0, 10) === new Date().toISOString().slice(0, 10),
              ).length,
              helper: "Field fixes documented today",
            },
          ]}
        />

        <div className="grid min-w-0 gap-8 xl:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)]">
          <section className="panel min-w-0 space-y-5">
            <div className="flex flex-col gap-4">
              <div>
                <div className="eyebrow">Department queue</div>
                <h2 className="section-title">Assigned and nearby requests</h2>
              </div>
              <div className="grid gap-3 md:grid-cols-3">
                <input
                  className="field"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search request or address"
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
                <select
                  className="field"
                  value={priority}
                  onChange={(event) => setPriority(event.target.value)}
                >
                  <option value="">All priorities</option>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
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
            />
          </section>

          <RequestDetailPanel
            request={selected}
            role="staff"
            busy={busy}
            onStatusChange={async ({ status: nextStatus, resolutionSummary }) => {
              if (!token || !selected) return;
              await apiFetch<ServiceRequest>(`/api/requests/${selected.id}/status`, {
                method: "PATCH",
                token,
                json: {
                  status: nextStatus,
                  resolutionSummary,
                },
              });
              await Promise.all([loadRequestDetail(selected.id), loadDashboard()]);
            }}
            onComment={async ({ body, image, isInternal }) => {
              if (!token || !selected) return;
              const payload = new FormData();
              payload.append("body", body);
              if (image) payload.append("image", image);
              payload.append("isInternal", String(Boolean(isInternal)));
              await apiFetch(`/api/requests/${selected.id}/comments`, {
                method: "POST",
                body: payload,
                token,
              });
              await Promise.all([loadRequestDetail(selected.id), loadDashboard()]);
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
            await loadDashboard();
          }}
        />
      </DashboardShell>
    </ProtectedPage>
  );
}
