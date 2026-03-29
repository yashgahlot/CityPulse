"use client";

import { useCallback, useEffect, useState } from "react";
import { ApiError, apiFetch } from "@/lib/api";
import { mergeSelectedRequest } from "@/lib/request-selection";
import type {
  AnalyticsSnapshot,
  Department,
  NotificationItem,
  RequestListResponse,
  ServiceRequest,
  UserDirectoryItem,
} from "@/lib/types";
import { ProtectedPage } from "@/components/layout/protected-page";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { useAuth } from "@/components/layout/auth-provider";
import { MetricBand } from "@/components/dashboard/metric-band";
import { NotificationPanel } from "@/components/dashboard/notification-panel";
import { RequestDetailPanel } from "@/components/requests/request-detail-panel";
import { RequestTable } from "@/components/requests/request-table";
import { BarChart } from "@/components/charts/bar-chart";
import { LineChart } from "@/components/charts/line-chart";
import { PieChart } from "@/components/charts/pie-chart";

export default function AdminDashboardPage() {
  const { token } = useAuth();
  const [analytics, setAnalytics] = useState<AnalyticsSnapshot | null>(null);
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [selected, setSelected] = useState<ServiceRequest | null>(null);
  const [users, setUsers] = useState<UserDirectoryItem[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    if (!token) return;
    setBusy(true);
    setError(null);

    try {
      const [
        analyticsResponse,
        requestResponse,
        userResponse,
        departmentResponse,
        notificationResponse,
      ] = await Promise.all([
        apiFetch<AnalyticsSnapshot>("/api/admin/analytics", { token }),
        apiFetch<RequestListResponse>("/api/requests?limit=8", { token }),
        apiFetch<{ data: UserDirectoryItem[] }>("/api/admin/users", { token }),
        apiFetch<{ data: Department[] }>("/api/admin/departments", { token }),
        apiFetch<{ data: NotificationItem[] }>("/api/notifications", { token }),
      ]);

      setAnalytics(analyticsResponse);
      setRequests(requestResponse.data);
      setSelected((current) =>
        mergeSelectedRequest(
          current,
          requestResponse.data.find((entry) => entry.id === current?.id) ??
            requestResponse.data[0] ??
            null,
        ),
      );
      setUsers(userResponse.data);
      setDepartments(departmentResponse.data);
      setNotifications(notificationResponse.data);
    } catch (issue) {
      setError(
        issue instanceof ApiError
          ? issue.message
          : "Unable to load the admin workspace.",
      );
    } finally {
      setBusy(false);
    }
  }, [token]);

  const loadRequestDetail = useCallback(async (requestId: number) => {
    if (!token) return;
    const response = await apiFetch<ServiceRequest>(`/api/requests/${requestId}`, { token });
    setSelected(response);
  }, [token]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  return (
    <ProtectedPage allowedRoles={["admin"]}>
      <DashboardShell
        title="Admin Analytics & Oversight"
        subtitle="Monitor citywide workload, track response performance, and intervene in routing when service demand shifts across departments."
      >
        {analytics ? (
          <MetricBand
            items={[
              {
                label: "Total requests",
                value: analytics.summary.totalRequests,
                helper: "All requests in the system",
              },
              {
                label: "Open vs closed",
                value: `${analytics.summary.openRequests} / ${analytics.summary.closedRequests}`,
                helper: "Operational load against completed work",
              },
              {
                label: "Avg resolution",
                value: `${analytics.summary.avgResolutionHours ?? 0}h`,
                helper: "Average time from submission to resolution",
              },
              {
                label: "Overdue",
                value: analytics.summary.overdueRequests,
                helper: "Past the default SLA threshold",
              },
            ]}
          />
        ) : null}

        {error ? (
          <div className="rounded-[1.25rem] bg-[#fde2e1] px-4 py-3 text-sm text-civic-rose">
            {error}
          </div>
        ) : null}

        {analytics ? (
          <div className="grid min-w-0 gap-6 xl:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)_minmax(0,0.95fr)] xl:items-stretch">
            <section className="panel min-w-0 h-full space-y-5 overflow-hidden xl:col-span-1">
              <div className="eyebrow">Category mix</div>
              <h2 className="section-title">Request volume by category</h2>
              <p className="text-sm leading-6 text-civic-slate">
                Compare which service categories are driving the current workload.
              </p>
              <div>
                <BarChart data={analytics.byCategory} />
              </div>
            </section>
            <section className="panel min-w-0 h-full space-y-5 overflow-hidden xl:col-span-1">
              <div className="eyebrow">Department split</div>
              <h2 className="section-title">Requests per department</h2>
              <p className="text-sm leading-6 text-civic-slate">
                View ownership concentration across departments at a glance.
              </p>
              <div>
                <PieChart data={analytics.byDepartment} />
              </div>
            </section>
            <section className="panel min-w-0 h-full space-y-5 overflow-hidden xl:col-span-1">
              <div className="eyebrow">Incoming trend</div>
              <h2 className="section-title">Seven-day request pattern</h2>
              <p className="text-sm leading-6 text-civic-slate">
                Spot spikes in public demand before they impact service levels.
              </p>
              <div>
                <LineChart data={analytics.trend} />
              </div>
            </section>
          </div>
        ) : null}

        <div className="grid min-w-0 gap-8 xl:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)] xl:items-start">
          <div className="min-w-0 space-y-8">
            <section className="panel min-w-0 space-y-6 overflow-hidden">
              <div>
                <div className="eyebrow">Operational queue</div>
                <h2 className="section-title">Requests requiring attention</h2>
                <p className="mt-3 max-w-[48ch] text-sm leading-6 text-civic-slate">
                  Priority-ranked service cases that need review, routing, or a status decision.
                </p>
              </div>
              <RequestTable
                requests={requests}
                selectedId={selected?.id}
                onSelect={(request) => {
                  setSelected((current) => mergeSelectedRequest(current, request));
                  void loadRequestDetail(request.id);
                }}
                showCitizen
                showDepartment
              />
            </section>

            <section className="panel min-w-0 overflow-hidden">
              <div className="eyebrow">User management</div>
              <h2 className="section-title">Staff and resident directory</h2>
              <p className="mt-3 max-w-[52ch] text-sm leading-6 text-civic-slate">
                Review active users, departmental placement, and the live request load tied to each account.
              </p>

              <div className="mt-6 overflow-hidden rounded-[1.5rem] border border-civic-ink/10 bg-white">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[640px] table-fixed">
                    <thead className="bg-civic-sand/60">
                      <tr className="text-left text-xs uppercase tracking-[0.16em] text-civic-slate">
                        <th className="px-5 py-4 font-medium">User</th>
                        <th className="px-5 py-4 font-medium">Role / Department</th>
                        <th className="px-5 py-4 font-medium">Open requests</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-civic-ink/10">
                      {users.map((entry) => (
                        <tr key={entry.id} className="align-top">
                          <td className="px-5 py-4">
                            <div className="min-w-0">
                              <div className="font-semibold text-civic-ink">
                                {entry.firstName} {entry.lastName}
                              </div>
                              <div className="mt-1 break-words text-sm text-civic-slate">
                                {entry.email}
                              </div>
                            </div>
                          </td>
                          <td className="px-5 py-4 text-sm text-civic-slate">
                            {entry.role}
                            {entry.departmentName ? ` · ${entry.departmentName}` : ""}
                          </td>
                          <td className="px-5 py-4 text-sm font-semibold text-civic-ink">
                            {entry.openRequestCount}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          </div>

          <div className="min-w-0 space-y-8">
            <RequestDetailPanel
              request={selected}
              role="admin"
              busy={busy}
              departments={departments}
              staffUsers={users.filter((entry) => entry.role === "staff")}
              onStatusChange={async ({ status, resolutionSummary }) => {
                if (!token || !selected) return;
                await apiFetch(`/api/requests/${selected.id}/status`, {
                  method: "PATCH",
                  token,
                  json: {
                    status,
                    resolutionSummary,
                  },
                });
                await Promise.all([loadRequestDetail(selected.id), loadDashboard()]);
              }}
              onAssign={async ({ departmentId, assignedTo }) => {
                if (!token || !selected) return;
                await apiFetch(`/api/requests/${selected.id}/assign`, {
                  method: "PATCH",
                  token,
                  json: { departmentId, assignedTo },
                });
                await Promise.all([loadRequestDetail(selected.id), loadDashboard()]);
              }}
              onComment={async ({ body, image, isInternal }) => {
                if (!token || !selected) return;
                const payload = new FormData();
                payload.append("body", body);
                payload.append("isInternal", String(Boolean(isInternal)));
                if (image) payload.append("image", image);
                await apiFetch(`/api/requests/${selected.id}/comments`, {
                  method: "POST",
                  body: payload,
                  token,
                });
                await Promise.all([loadRequestDetail(selected.id), loadDashboard()]);
              }}
            />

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
          </div>
        </div>
      </DashboardShell>
    </ProtectedPage>
  );
}
