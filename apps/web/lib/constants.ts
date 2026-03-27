import type { RequestStatus, UserRole } from "./types";

export const demoAccounts = [
  {
    role: "Admin" as const,
    email: "admin@harborview.gov",
    password: "Password123!",
    helper: "Analytics, oversight, and routing control",
  },
  {
    role: "Staff" as const,
    email: "pw.staff@harborview.gov",
    password: "Password123!",
    helper: "Public Works assignment queue",
  },
  {
    role: "Citizen" as const,
    email: "citizen@harborview.gov",
    password: "Password123!",
    helper: "Resident portal and request tracking",
  },
];

export const requestFlow: RequestStatus[] = [
  "submitted",
  "assigned",
  "in_progress",
  "resolved",
  "closed",
];

export function dashboardPath(role: UserRole) {
  if (role === "admin") return "/admin/dashboard";
  if (role === "staff") return "/staff/dashboard";
  return "/citizen/dashboard";
}
