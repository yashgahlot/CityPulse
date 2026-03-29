"use client";

import { useEffect, useState } from "react";
import type {
  Department,
  RequestStatus,
  ServiceRequest,
  UserDirectoryItem,
  UserRole,
} from "@/lib/types";
import { formatDate } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { RequestTimeline } from "@/components/dashboard/request-timeline";

const transitionMap: Record<RequestStatus, RequestStatus[]> = {
  submitted: ["assigned"],
  assigned: ["in_progress", "resolved"],
  in_progress: ["resolved"],
  resolved: ["closed", "in_progress"],
  closed: [],
};

type RequestDetailPanelProps = {
  request: ServiceRequest | null;
  role: UserRole;
  busy?: boolean;
  departments?: Department[];
  staffUsers?: UserDirectoryItem[];
  onStatusChange?: (payload: {
    status: RequestStatus;
    resolutionSummary?: string;
  }) => Promise<void>;
  onAssign?: (payload: {
    departmentId: number;
    assignedTo?: number | null;
  }) => Promise<void>;
  onComment?: (payload: {
    body: string;
    isInternal?: boolean;
    image?: File | null;
  }) => Promise<void>;
};

export function RequestDetailPanel({
  request,
  role,
  busy = false,
  departments = [],
  staffUsers = [],
  onStatusChange,
  onAssign,
  onComment,
}: RequestDetailPanelProps) {
  const [nextStatus, setNextStatus] = useState<RequestStatus | "">("");
  const [resolutionSummary, setResolutionSummary] = useState("");
  const [comment, setComment] = useState("");
  const [isInternal, setIsInternal] = useState(role !== "citizen");
  const [commentImage, setCommentImage] = useState<File | null>(null);
  const [departmentId, setDepartmentId] = useState<number | "">("");
  const [assignedTo, setAssignedTo] = useState<number | "">("");

  useEffect(() => {
    if (!request) return;

    setNextStatus("");
    setResolutionSummary(request.resolutionSummary ?? "");
    setComment("");
    setIsInternal(role !== "citizen");
    setCommentImage(null);
    setDepartmentId(request.department?.id ?? "");
    setAssignedTo(request.assignee?.id ?? "");
  }, [request, role]);

  if (!request) {
    return (
      <section className="panel flex min-h-[28rem] self-start items-center justify-center">
        <div className="max-w-sm text-center text-civic-slate">
          Select a request to view the full timeline, comments, routing, and update actions.
        </div>
      </section>
    );
  }

  const availableTransitions = transitionMap[request.status];

  return (
    <section className="panel min-w-0 self-start space-y-8">
      <div className="space-y-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-start sm:justify-between">
          <div className="min-w-0">
            <div className="eyebrow">{request.requestCode}</div>
            <h2 className="break-words text-[clamp(1.8rem,8vw,2.7rem)] font-semibold leading-tight text-civic-ink">
              {request.title}
            </h2>
            <div className="mt-2 text-sm text-civic-slate">
              {request.category.name} · {request.department?.name ?? "Unassigned"}
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <StatusBadge type="status" value={request.status} />
            <StatusBadge type="priority" value={request.priority} />
          </div>
        </div>
        <RequestTimeline status={request.status} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.05fr),minmax(270px,0.95fr)]">
        <div className="rounded-[1.5rem] border border-civic-ink/10 bg-civic-sand/55 p-5 sm:p-6">
          <div className="eyebrow">Issue</div>
          <p className="mt-3 text-sm leading-7 text-civic-slate">{request.description}</p>
          <div className="mt-5 grid gap-3 text-sm text-civic-slate">
            <div>
              <span className="font-semibold text-civic-ink">Location:</span>{" "}
              {request.addressLine}
            </div>
            <div>
              <span className="font-semibold text-civic-ink">Submitted:</span>{" "}
              {formatDate(request.submittedAt)}
            </div>
            <div>
              <span className="font-semibold text-civic-ink">Assignee:</span>{" "}
              {request.assignee?.name ?? "No assignee"}
            </div>
            <div>
              <span className="font-semibold text-civic-ink">Resident:</span>{" "}
              {request.citizen.name}
            </div>
            <div>
              <span className="font-semibold text-civic-ink">SLA due:</span>{" "}
              {formatDate(request.dueAt)}
            </div>
          </div>
        </div>

        <div className="rounded-[1.5rem] border border-civic-ink/10 bg-white p-5 sm:p-6">
          <div className="eyebrow">Images & resolution</div>
          {request.imageUrl ? (
            <img
              src={`${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000"}${request.imageUrl}`}
              alt={request.title}
              className="mt-4 h-40 w-full rounded-[1.25rem] object-cover sm:h-48"
            />
          ) : (
            <div className="mt-4 rounded-[1.25rem] border border-dashed border-civic-ink/15 px-4 py-12 text-center text-sm text-civic-slate">
              No image was attached to this request.
            </div>
          )}
          <div className="mt-5 text-sm text-civic-slate">
            {request.resolutionSummary ?? "No resolution summary has been recorded yet."}
          </div>
        </div>
      </div>

      {onStatusChange && availableTransitions.length > 0 ? (
        <form
          className="grid gap-4 rounded-[1.5rem] border border-civic-ink/10 bg-white p-5 sm:p-6"
          onSubmit={async (event) => {
            event.preventDefault();
            if (!nextStatus) return;
            await onStatusChange({
              status: nextStatus,
              resolutionSummary: resolutionSummary || undefined,
            });
            setNextStatus("");
          }}
        >
          <div className="eyebrow">Workflow control</div>
          <div className="grid gap-4 xl:grid-cols-[0.9fr,1.2fr,auto] xl:items-end">
            <label className="space-y-2 text-sm text-civic-slate">
              Next status
              <select
                value={nextStatus}
                onChange={(event) => setNextStatus(event.target.value as RequestStatus)}
                className="field"
              >
                <option value="">Select status</option>
                {availableTransitions.map((status) => (
                  <option key={status} value={status}>
                    {status.replaceAll("_", " ")}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-2 text-sm text-civic-slate">
              Resolution summary
              <input
                value={resolutionSummary}
                onChange={(event) => setResolutionSummary(event.target.value)}
                className="field"
                placeholder="Document the fix, follow-up, or closure note"
              />
            </label>
            <Button type="submit" disabled={!nextStatus || busy} className="w-full xl:w-auto">
              Update status
            </Button>
          </div>
        </form>
      ) : null}

      {onAssign && (role === "admin" || role === "staff") ? (
        <form
          className="grid gap-4 rounded-[1.5rem] border border-civic-ink/10 bg-white p-5 sm:p-6"
          onSubmit={async (event) => {
            event.preventDefault();
            if (!departmentId) return;
            await onAssign({
              departmentId: Number(departmentId),
              assignedTo: assignedTo ? Number(assignedTo) : null,
            });
          }}
        >
          <div className="eyebrow">Routing</div>
          <div className="grid gap-4 xl:grid-cols-[1fr,1fr,auto] xl:items-end">
            <label className="space-y-2 text-sm text-civic-slate">
              Department
              <select
                value={departmentId}
                onChange={(event) =>
                  setDepartmentId(event.target.value ? Number(event.target.value) : "")
                }
                className="field"
              >
                <option value="">Select department</option>
                {departments.map((department) => (
                  <option key={department.id} value={department.id}>
                    {department.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-2 text-sm text-civic-slate">
              Assignee
              <select
                value={assignedTo}
                onChange={(event) =>
                  setAssignedTo(event.target.value ? Number(event.target.value) : "")
                }
                className="field"
              >
                <option value="">Leave unassigned</option>
                {staffUsers
                  .filter((staffUser) =>
                    departmentId ? staffUser.departmentId === Number(departmentId) : true,
                  )
                  .map((staffUser) => (
                    <option key={staffUser.id} value={staffUser.id}>
                      {staffUser.firstName} {staffUser.lastName}
                    </option>
                  ))}
              </select>
            </label>
            <Button
              type="submit"
              variant="secondary"
              disabled={!departmentId || busy}
              className="w-full xl:w-auto"
            >
              Apply routing
            </Button>
          </div>
        </form>
      ) : null}

      {onComment ? (
        <form
          className="space-y-4 rounded-[1.5rem] border border-civic-ink/10 bg-civic-sand/55 p-5 sm:p-6"
          onSubmit={async (event) => {
            event.preventDefault();
            if (!comment.trim()) return;
            await onComment({
              body: comment,
              isInternal: role === "citizen" ? false : isInternal,
              image: commentImage,
            });
            setComment("");
            setCommentImage(null);
          }}
        >
          <div className="eyebrow">Notes & updates</div>
          <textarea
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            className="field min-h-32"
            placeholder={
              role === "citizen"
                ? "Share what you observed on site."
                : "Add a visible update, handoff note, or field observation."
            }
          />
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="grid flex-1 gap-3 md:grid-cols-[minmax(0,1fr),auto] md:items-center">
              <input
                type="file"
                accept="image/*"
                onChange={(event) => setCommentImage(event.target.files?.[0] ?? null)}
                className="field max-w-full text-sm file:mr-3 file:mb-2 file:rounded-full file:border-0 file:bg-civic-ink file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white sm:file:mb-0 sm:file:mr-4"
              />
              {role !== "citizen" ? (
                <label className="flex items-center gap-2 text-sm text-civic-slate">
                  <input
                    type="checkbox"
                    checked={isInternal}
                    onChange={(event) => setIsInternal(event.target.checked)}
                  />
                  Internal note
                </label>
              ) : null}
            </div>
            <Button
              type="submit"
              disabled={!comment.trim() || busy}
              className="w-full lg:shrink-0 lg:w-auto"
            >
              Post update
            </Button>
          </div>
        </form>
      ) : null}

      <div className="space-y-3">
        <div className="eyebrow">Comment log</div>
        {request.comments?.length ? (
          request.comments.map((entry) => (
            <article
              key={entry.id}
              className="rounded-[1.5rem] border border-civic-ink/10 bg-white p-4 sm:p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="font-semibold text-civic-ink">
                  {entry.author.name ?? "System"}
                </div>
                <div className="text-xs uppercase tracking-[0.14em] text-civic-slate">
                  {formatDate(entry.createdAt)}
                </div>
              </div>
              <div className="mt-3 text-sm leading-7 text-civic-slate">{entry.body}</div>
              {entry.imageUrl ? (
                <img
                  src={`${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000"}${entry.imageUrl}`}
                  alt="Comment attachment"
                  className="mt-4 h-36 w-full rounded-[1.25rem] object-cover"
                />
              ) : null}
              {entry.isInternal ? (
                <div className="mt-3 text-xs uppercase tracking-[0.14em] text-civic-rose">
                  Internal note
                </div>
              ) : null}
            </article>
          ))
        ) : (
          <div className="rounded-[1.5rem] border border-dashed border-civic-ink/15 px-4 py-10 text-center text-sm text-civic-slate">
            No comments have been added yet.
          </div>
        )}
      </div>
    </section>
  );
}
