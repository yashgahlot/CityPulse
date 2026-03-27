"use client";

import type { ServiceRequest } from "@/lib/types";
import { cn, formatDate } from "@/lib/utils";
import { StatusBadge } from "@/components/ui/status-badge";

type RequestTableProps = {
  requests: ServiceRequest[];
  selectedId?: number | null;
  onSelect?: (request: ServiceRequest) => void;
  showCitizen?: boolean;
  showDepartment?: boolean;
};

function requestMeta(
  request: ServiceRequest,
  showCitizen: boolean,
  showDepartment: boolean,
) {
  const items = [
    {
      label: "Category",
      value: request.category.name,
    },
  ];

  if (showCitizen) {
    items.push({
      label: "Resident",
      value: request.citizen.name,
    });
  }

  if (showDepartment) {
    items.push({
      label: "Department",
      value: request.department?.name ?? "Unassigned",
    });
  }

  if (!showCitizen && !showDepartment) {
    items.push(
      {
        label: "Resident",
        value: request.citizen.name,
      },
      {
        label: "Location",
        value: request.addressLine,
      },
    );
  }

  return items.slice(0, 3);
}

export function RequestTable({
  requests,
  selectedId,
  onSelect,
  showCitizen = false,
  showDepartment = false,
}: RequestTableProps) {
  if (requests.length === 0) {
    return (
      <div className="rounded-[1.75rem] border border-dashed border-civic-ink/12 bg-white/70 px-5 py-12 text-center text-sm leading-7 text-civic-slate">
        No requests match the current filters.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-[1.75rem] border border-civic-ink/10 bg-white">
      <div className="flex items-center justify-between gap-3 border-b border-civic-ink/8 bg-civic-sand/55 px-5 py-4">
        <div className="text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-civic-slate">
          Service queue
        </div>
        <div className="text-sm text-civic-slate">
          {requests.length} active {requests.length === 1 ? "request" : "requests"}
        </div>
      </div>

      <div className="divide-y divide-civic-ink/8">
        {requests.map((request) => {
          const meta = requestMeta(request, showCitizen, showDepartment);
          const isSelected = request.id === selectedId;

          return (
            <button
              key={request.id}
              type="button"
              onClick={() => onSelect?.(request)}
              className={cn(
                "block w-full px-5 py-5 text-left transition duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-civic-sea/35 focus-visible:ring-inset",
                isSelected
                  ? "bg-civic-sea/8"
                  : "bg-white hover:bg-civic-sand/35",
              )}
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <div className="text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-civic-slate">
                    {request.requestCode}
                  </div>
                  <div className="mt-2 break-words text-xl font-semibold leading-7 text-civic-ink">
                    {request.title}
                  </div>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <StatusBadge type="status" value={request.status} />
                  <StatusBadge type="priority" value={request.priority} />
                </div>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {meta.map((item) => (
                  <div
                    key={`${request.id}-${item.label}`}
                    className="rounded-[1.15rem] border border-civic-ink/8 bg-civic-sand/45 px-4 py-3"
                  >
                    <div className="text-[0.68rem] uppercase tracking-[0.16em] text-civic-slate/85">
                      {item.label}
                    </div>
                    <div className="mt-2 break-words text-sm font-medium leading-6 text-civic-ink">
                      {item.value}
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-civic-slate">
                <span>
                  Updated{" "}
                  <span className="font-medium text-civic-ink">
                    {formatDate(request.updatedAt)}
                  </span>
                </span>
                {request.assignee ? (
                  <span>
                    Assigned to{" "}
                    <span className="font-medium text-civic-ink">
                      {request.assignee.name}
                    </span>
                  </span>
                ) : (
                  <span>Awaiting assignment</span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
