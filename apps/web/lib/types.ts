export type UserRole = "admin" | "staff" | "citizen";
export type RequestStatus =
  | "submitted"
  | "assigned"
  | "in_progress"
  | "resolved"
  | "closed";
export type Priority = "low" | "medium" | "high";

export interface UserProfile {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  avatarUrl: string | null;
  isActive: boolean;
  role: UserRole;
  departmentId: number | null;
  departmentName: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  token: string;
  user: UserProfile;
}

export interface Department {
  id: number;
  name: string;
  code: string;
  description: string;
  contactEmail: string | null;
}

export interface Category {
  id: number;
  slug: string;
  name: string;
  description: string;
  defaultPriority: Priority;
  slaHours: number;
  department: {
    id: number;
    name: string;
    code: string;
  };
}

export interface RequestComment {
  id: number;
  body: string;
  imageUrl: string | null;
  isInternal: boolean;
  createdAt: string;
  author: {
    id: number | null;
    name: string | null;
    email: string | null;
  };
}

export interface ServiceRequest {
  id: number;
  requestCode: string;
  title: string;
  description: string;
  status: RequestStatus;
  priority: Priority;
  addressLine: string;
  latitude: number | null;
  longitude: number | null;
  imageUrl: string | null;
  resolutionSummary: string | null;
  submittedAt: string;
  assignedAt: string | null;
  inProgressAt: string | null;
  resolvedAt: string | null;
  closedAt: string | null;
  dueAt: string | null;
  createdAt: string;
  updatedAt: string;
  category: {
    id: number;
    name: string;
    slug: string;
  };
  department: {
    id: number;
    name: string;
    code: string;
  } | null;
  citizen: {
    id: number;
    name: string;
    email: string;
  };
  assignee: {
    id: number;
    name: string;
    email: string;
  } | null;
  comments?: RequestComment[];
}

export interface RequestListResponse {
  data: ServiceRequest[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface NotificationItem {
  id: number;
  type: string;
  title: string;
  message: string;
  isRead: boolean;
  readAt: string | null;
  createdAt: string;
  requestId: number | null;
  requestCode: string | null;
}

export interface ChartDatum {
  label: string;
  value: number;
}

export interface AnalyticsSnapshot {
  summary: {
    totalRequests: number;
    openRequests: number;
    closedRequests: number;
    avgResolutionHours: number | null;
    overdueRequests: number;
  };
  byCategory: ChartDatum[];
  byDepartment: ChartDatum[];
  byStatus: ChartDatum[];
  trend: ChartDatum[];
}

export interface PublicTracking {
  requestCode: string;
  title: string;
  description: string;
  status: RequestStatus;
  priority: Priority;
  addressLine: string;
  submittedAt: string;
  resolvedAt: string | null;
  closedAt: string | null;
  departmentName: string | null;
  categoryName: string;
}

export interface CatalogResponse {
  categories: Category[];
  stats: {
    totalRequests: number;
    openRequests: number;
    resolvedThisWeek: number;
  };
}

export interface UserDirectoryItem extends Omit<UserProfile, "passwordHash"> {
  openRequestCount: number;
}
