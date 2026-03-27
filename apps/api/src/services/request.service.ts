import { withTransaction } from "../config/database.js";
import {
  assignRequest as assignRequestRecord,
  findLeastBusyStaffByDepartment,
  findRequestByIdOrCode,
  getCategoryById,
  getPublicRequestByCode,
  getPublicStats,
  insertComment,
  insertRequest,
  listCategories,
  listRequestComments,
  listRequests,
  updateRequestStatus as updateRequestStatusRecord,
  type RequestRecord,
} from "../repositories/request.repository.js";
import { createAuditLog } from "./audit.service.js";
import { queueNotifications } from "./notification.service.js";
import { AppError } from "../utils/http-error.js";
import { generateRequestCode } from "../utils/request-code.js";

const statusTransitions: Record<RequestRecord["status"], RequestRecord["status"][]> = {
  submitted: ["assigned"],
  assigned: ["in_progress", "resolved"],
  in_progress: ["resolved"],
  resolved: ["closed", "in_progress"],
  closed: [],
};

function normalizeId(value: unknown) {
  if (value === null || value === undefined) {
    return null;
  }

  const normalizedValue = Number(value);
  return Number.isNaN(normalizedValue) ? null : normalizedValue;
}

function ensureCanAccessRequest(user: Express.AuthUser, request: RequestRecord) {
  if (user.role === "admin") {
    return;
  }

  if (user.role === "citizen" && normalizeId(request.citizen.id) === user.id) {
    return;
  }

  if (
    user.role === "staff" &&
    (
      normalizeId(request.assignee?.id) === user.id ||
      normalizeId(request.department?.id) === normalizeId(user.departmentId)
    )
  ) {
    return;
  }

  throw new AppError("You do not have access to this request", 403);
}

function ensureStaffCanModify(user: Express.AuthUser, request: RequestRecord) {
  if (user.role === "admin") {
    return;
  }

  if (
    user.role === "staff" &&
    (
      normalizeId(request.department?.id) === normalizeId(user.departmentId) ||
      normalizeId(request.assignee?.id) === user.id
    )
  ) {
    return;
  }

  throw new AppError("Only staff or admins can modify this request", 403);
}

export async function getCatalog() {
  const [categories, stats] = await Promise.all([listCategories(), getPublicStats()]);
  return { categories, stats };
}

export async function getPublicTracking(requestCode: string) {
  const request = await getPublicRequestByCode(requestCode);

  if (!request) {
    throw new AppError("Request not found", 404);
  }

  return request;
}

export async function getRequest(identifier: string, user: Express.AuthUser) {
  const request = await findRequestByIdOrCode(identifier);

  if (!request) {
    throw new AppError("Request not found", 404);
  }

  ensureCanAccessRequest(user, request);

  const comments = await listRequestComments(request.id);

  const visibleComments =
    user.role === "citizen"
      ? comments.filter((comment) => !comment.isInternal)
      : comments;

  return {
    ...request,
    comments: visibleComments,
  };
}

export async function getRequestList(
  user: Express.AuthUser,
  filters: {
    status?: string;
    priority?: string;
    categoryId?: string;
    departmentId?: string;
    search?: string;
    page?: string;
    limit?: string;
  },
) {
  const conditions: string[] = [];
  const params: unknown[] = [];

  if (user.role === "citizen") {
    params.push(user.id);
    conditions.push(`r.citizen_id = $${params.length}`);
  }

  if (user.role === "staff") {
    params.push(user.departmentId, user.id);
    conditions.push(`(r.department_id = $${params.length - 1} OR r.assigned_to = $${params.length})`);
  }

  if (filters.status) {
    params.push(filters.status);
    conditions.push(`r.status = $${params.length}`);
  }

  if (filters.priority) {
    params.push(filters.priority);
    conditions.push(`r.priority = $${params.length}`);
  }

  if (filters.categoryId) {
    params.push(Number(filters.categoryId));
    conditions.push(`r.category_id = $${params.length}`);
  }

  if (filters.departmentId) {
    params.push(Number(filters.departmentId));
    conditions.push(`r.department_id = $${params.length}`);
  }

  if (filters.search) {
    params.push(`%${filters.search.toLowerCase()}%`);
    conditions.push(
      `(
        LOWER(r.title) LIKE $${params.length}
        OR LOWER(r.description) LIKE $${params.length}
        OR LOWER(r.request_code) LIKE $${params.length}
        OR LOWER(r.address_line) LIKE $${params.length}
      )`,
    );
  }

  const page = Math.max(1, Number(filters.page ?? 1));
  const limit = Math.max(1, Math.min(Number(filters.limit ?? 10), 50));
  const offset = (page - 1) * limit;
  const whereSql = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  const result = await listRequests({ whereSql, params, limit, offset });

  return {
    ...result,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(result.total / limit)),
  };
}

export async function createRequest(
  user: Express.AuthUser,
  input: {
    title: string;
    description: string;
    categoryId: number;
    priority?: "low" | "medium" | "high";
    addressLine: string;
    latitude?: number | null;
    longitude?: number | null;
    imageUrl?: string | null;
  },
) {
  const category = await getCategoryById(input.categoryId);

  if (!category) {
    throw new AppError("Category not found", 404);
  }

  const dueAt = new Date(Date.now() + category.slaHours * 60 * 60 * 1000);

  const request = await withTransaction(async (client) => {
    const insertedRequest = await insertRequest(client, {
      requestCode: generateRequestCode(),
      title: input.title,
      description: input.description,
      categoryId: category.id,
      citizenId: user.id,
      departmentId: category.departmentId,
      priority: input.priority ?? category.defaultPriority,
      addressLine: input.addressLine,
      latitude: input.latitude,
      longitude: input.longitude,
      imageUrl: input.imageUrl,
      dueAt,
    });

    await createAuditLog(client, {
      requestId: insertedRequest.id,
      userId: user.id,
      action: "request_created",
      entityId: String(insertedRequest.id),
      newValue: {
        title: input.title,
        category: category.slug,
        priority: input.priority ?? category.defaultPriority,
      },
      metadata: {
        source: "citizen-portal",
      },
    });

    const assignee = await findLeastBusyStaffByDepartment(category.departmentId);

    if (assignee) {
      await assignRequestRecord(client, insertedRequest.id, {
        departmentId: category.departmentId,
        assignedTo: assignee.id,
      });

      await createAuditLog(client, {
        requestId: insertedRequest.id,
        userId: user.id,
        action: "request_auto_routed",
        entityId: String(insertedRequest.id),
        newValue: {
          departmentId: category.departmentId,
          assignedTo: assignee.id,
        },
        metadata: {
          category: category.slug,
          routingMode: "least-busy-staff",
        },
      });

      await queueNotifications(client, [
        {
          userId: assignee.id,
          requestId: insertedRequest.id,
          type: "assignment",
          title: "New request assigned",
          message: `${input.title} has been routed to your department.`,
        },
        {
          userId: user.id,
          requestId: insertedRequest.id,
          type: "status",
          title: "Request received",
          message: `Your request has been routed to ${category.departmentName}.`,
        },
      ]);
    }

    return insertedRequest;
  });

  return getRequest(String(request.id), user);
}

export async function assignRequest(
  user: Express.AuthUser,
  identifier: string,
  input: {
    departmentId: number;
    assignedTo?: number | null;
  },
) {
  const request = await findRequestByIdOrCode(identifier);

  if (!request) {
    throw new AppError("Request not found", 404);
  }

  ensureStaffCanModify(user, request);

  if (
    user.role === "staff" &&
    normalizeId(request.department?.id) !== normalizeId(user.departmentId)
  ) {
    throw new AppError("Staff can only reassign requests in their department", 403);
  }

  await withTransaction(async (client) => {
    await assignRequestRecord(client, request.id, {
      departmentId: input.departmentId,
      assignedTo: input.assignedTo ?? null,
    });

    await createAuditLog(client, {
      requestId: request.id,
      userId: user.id,
      action: "request_reassigned",
      entityId: request.requestCode,
      oldValue: {
        departmentId: request.department?.id ?? null,
        assignedTo: request.assignee?.id ?? null,
      },
      newValue: {
        departmentId: input.departmentId,
        assignedTo: input.assignedTo ?? null,
      },
    });

    const notifications: Array<{
      userId: number;
      requestId: number;
      type: string;
      title: string;
      message: string;
    }> = [];

    if (input.assignedTo) {
      notifications.push({
        userId: input.assignedTo,
        requestId: request.id,
        type: "assignment",
        title: "Request reassigned",
        message: `${request.requestCode} has been assigned to you.`,
      });
    }

    notifications.push({
      userId: request.citizen.id,
      requestId: request.id,
      type: "status",
      title: "Request routing updated",
      message: `${request.requestCode} has been reassigned for follow-up.`,
    });

    await queueNotifications(client, notifications);
  });

  return getRequest(identifier, user);
}

export async function changeRequestStatus(
  user: Express.AuthUser,
  identifier: string,
  input: {
    status: RequestRecord["status"];
    resolutionSummary?: string | null;
  },
) {
  const request = await findRequestByIdOrCode(identifier);

  if (!request) {
    throw new AppError("Request not found", 404);
  }

  ensureStaffCanModify(user, request);

  if (!statusTransitions[request.status].includes(input.status)) {
    throw new AppError(
      `Invalid status transition from ${request.status} to ${input.status}`,
      422,
    );
  }

  await withTransaction(async (client) => {
    await updateRequestStatusRecord(client, request.id, input);

    await createAuditLog(client, {
      requestId: request.id,
      userId: user.id,
      action: "status_changed",
      entityId: request.requestCode,
      oldValue: { status: request.status },
      newValue: {
        status: input.status,
        resolutionSummary: input.resolutionSummary ?? null,
      },
    });

    await queueNotifications(client, [
      {
        userId: request.citizen.id,
        requestId: request.id,
        type: "status",
        title: "Request status updated",
        message: `${request.requestCode} is now ${input.status.replace("_", " ")}.`,
      },
      ...(request.assignee?.id
        ? [
            {
              userId: request.assignee.id,
              requestId: request.id,
              type: "status",
              title: "Assigned request updated",
              message: `${request.requestCode} status changed to ${input.status.replace("_", " ")}.`,
            },
          ]
        : []),
    ]);
  });

  return getRequest(identifier, user);
}

export async function addComment(
  user: Express.AuthUser,
  identifier: string,
  input: {
    body: string;
    imageUrl?: string | null;
    isInternal?: boolean;
  },
) {
  const request = await findRequestByIdOrCode(identifier);

  if (!request) {
    throw new AppError("Request not found", 404);
  }

  ensureCanAccessRequest(user, request);

  if (user.role === "citizen" && input.isInternal) {
    throw new AppError("Citizens cannot post internal notes", 403);
  }

  await withTransaction(async (client) => {
    await insertComment(client, {
      requestId: request.id,
      userId: user.id,
      body: input.body,
      imageUrl: input.imageUrl,
      isInternal: user.role === "citizen" ? false : Boolean(input.isInternal),
    });

    await createAuditLog(client, {
      requestId: request.id,
      userId: user.id,
      action: "comment_added",
      entityId: request.requestCode,
      metadata: {
        isInternal: user.role === "citizen" ? false : Boolean(input.isInternal),
      },
    });

    const recipientIds = new Set<number>();
    recipientIds.add(request.citizen.id);

    if (request.assignee?.id) {
      recipientIds.add(request.assignee.id);
    }

    recipientIds.delete(user.id);

    await queueNotifications(
      client,
      Array.from(recipientIds).map((recipientId) => ({
        userId: recipientId,
        requestId: request.id,
        type: "comment",
        title: "Request updated",
        message: `${request.requestCode} received a new ${user.role === "citizen" ? "resident update" : "staff note"}.`,
      })),
    );
  });

  return getRequest(identifier, user);
}
