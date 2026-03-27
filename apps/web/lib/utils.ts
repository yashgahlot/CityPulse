import type { Priority, RequestStatus } from "./types";

export function cn(...values: Array<string | undefined | false | null>) {
  return values.filter(Boolean).join(" ");
}

export function formatDate(value?: string | null) {
  if (!value) return "Not available";

  return new Intl.DateTimeFormat("en-CA", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export function formatStatus(status: RequestStatus) {
  return status.replaceAll("_", " ");
}

export function statusTone(status: RequestStatus) {
  switch (status) {
    case "closed":
    case "resolved":
      return "success";
    case "in_progress":
      return "warning";
    case "submitted":
      return "muted";
    default:
      return "info";
  }
}

export function priorityTone(priority: Priority) {
  switch (priority) {
    case "high":
      return "danger";
    case "medium":
      return "warning";
    default:
      return "success";
  }
}

export function initials(name: string) {
  return name
    .split(" ")
    .map((segment) => segment[0]?.toUpperCase() ?? "")
    .slice(0, 2)
    .join("");
}
