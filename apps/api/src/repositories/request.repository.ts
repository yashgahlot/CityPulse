import type { PoolClient } from "pg";
import { query } from "../config/database.js";

const REQUEST_SELECT = `
  SELECT
    r.id,
    r.request_code AS "requestCode",
    r.title,
    r.description,
    r.status,
    r.priority,
    r.address_line AS "addressLine",
    r.latitude,
    r.longitude,
    r.image_url AS "imageUrl",
    r.resolution_summary AS "resolutionSummary",
    r.submitted_at AS "submittedAt",
    r.assigned_at AS "assignedAt",
    r.in_progress_at AS "inProgressAt",
    r.resolved_at AS "resolvedAt",
    r.closed_at AS "closedAt",
    r.due_at AS "dueAt",
    r.created_at AS "createdAt",
    r.updated_at AS "updatedAt",
    json_build_object(
      'id', sc.id,
      'name', sc.name,
      'slug', sc.slug
    ) AS category,
    CASE
      WHEN d.id IS NULL THEN NULL
      ELSE json_build_object('id', d.id, 'name', d.name, 'code', d.code)
    END AS department,
    json_build_object(
      'id', citizen.id,
      'name', citizen.first_name || ' ' || citizen.last_name,
      'email', citizen.email
    ) AS citizen,
    CASE
      WHEN assignee.id IS NULL THEN NULL
      ELSE json_build_object(
        'id', assignee.id,
        'name', assignee.first_name || ' ' || assignee.last_name,
        'email', assignee.email
      )
    END AS assignee
  FROM requests r
  JOIN service_categories sc ON sc.id = r.category_id
  LEFT JOIN departments d ON d.id = r.department_id
  JOIN users citizen ON citizen.id = r.citizen_id
  LEFT JOIN users assignee ON assignee.id = r.assigned_to
`;

export type RequestRecord = {
  id: number;
  requestCode: string;
  title: string;
  description: string;
  status: "submitted" | "assigned" | "in_progress" | "resolved" | "closed";
  priority: "low" | "medium" | "high";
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
  category: { id: number; name: string; slug: string };
  department: { id: number; name: string; code: string } | null;
  citizen: { id: number; name: string; email: string };
  assignee: { id: number; name: string; email: string } | null;
};

export async function getCategoryById(categoryId: number) {
  const rows = await query<{
    id: number;
    name: string;
    slug: string;
    description: string;
    departmentId: number;
    departmentName: string;
    defaultPriority: "low" | "medium" | "high";
    slaHours: number;
  }>(
    `
      SELECT
        sc.id,
        sc.name,
        sc.slug,
        sc.description,
        sc.department_id AS "departmentId",
        d.name AS "departmentName",
        sc.default_priority AS "defaultPriority",
        sc.sla_hours AS "slaHours"
      FROM service_categories sc
      JOIN departments d ON d.id = sc.department_id
      WHERE sc.id = $1
      LIMIT 1
    `,
    [categoryId],
  );

  return rows[0] ?? null;
}

export async function listCategories() {
  return query<{
    id: number;
    slug: string;
    name: string;
    description: string;
    defaultPriority: "low" | "medium" | "high";
    slaHours: number;
    department: { id: number; name: string; code: string };
  }>(
    `
      SELECT
        sc.id,
        sc.slug,
        sc.name,
        sc.description,
        sc.default_priority AS "defaultPriority",
        sc.sla_hours AS "slaHours",
        json_build_object('id', d.id, 'name', d.name, 'code', d.code) AS department
      FROM service_categories sc
      JOIN departments d ON d.id = sc.department_id
      ORDER BY sc.name
    `,
  );
}

export async function listDepartments() {
  return query<{
    id: number;
    name: string;
    code: string;
    description: string;
    contactEmail: string | null;
  }>(
    `
      SELECT
        id,
        name,
        code,
        description,
        contact_email AS "contactEmail"
      FROM departments
      ORDER BY name
    `,
  );
}

export async function findLeastBusyStaffByDepartment(departmentId: number) {
  const rows = await query<{
    id: number;
    email: string;
    name: string;
    departmentId: number;
    openLoad: number;
  }>(
    `
      SELECT
        u.id,
        u.email,
        u.first_name || ' ' || u.last_name AS name,
        u.department_id AS "departmentId",
        COUNT(r.id) FILTER (
          WHERE r.status IN ('assigned', 'in_progress', 'resolved')
        )::int AS "openLoad"
      FROM users u
      JOIN roles role_def ON role_def.id = u.role_id
      LEFT JOIN requests r ON r.assigned_to = u.id
      WHERE role_def.name = 'staff'
        AND u.department_id = $1
        AND u.is_active = TRUE
      GROUP BY u.id
      ORDER BY "openLoad" ASC, u.created_at ASC
      LIMIT 1
    `,
    [departmentId],
  );

  return rows[0] ?? null;
}

export async function insertRequest(
  client: PoolClient,
  input: {
    requestCode: string;
    title: string;
    description: string;
    categoryId: number;
    citizenId: number;
    departmentId: number;
    priority: "low" | "medium" | "high";
    addressLine: string;
    latitude?: number | null;
    longitude?: number | null;
    imageUrl?: string | null;
    dueAt: Date;
  },
) {
  const result = await client.query<{ id: number }>(
    `
      INSERT INTO requests (
        request_code,
        title,
        description,
        category_id,
        citizen_id,
        department_id,
        priority,
        address_line,
        latitude,
        longitude,
        image_url,
        due_at
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
      RETURNING id
    `,
    [
      input.requestCode,
      input.title,
      input.description,
      input.categoryId,
      input.citizenId,
      input.departmentId,
      input.priority,
      input.addressLine,
      input.latitude ?? null,
      input.longitude ?? null,
      input.imageUrl ?? null,
      input.dueAt,
    ],
  );

  return result.rows[0];
}

export async function assignRequest(
  client: PoolClient,
  requestId: number,
  input: {
    departmentId: number;
    assignedTo: number | null;
  },
) {
  await client.query(
    `
      UPDATE requests
      SET
        department_id = $2::bigint,
        assigned_to = $3::bigint,
        status = CASE WHEN $3::bigint IS NULL THEN status ELSE 'assigned' END,
        assigned_at = CASE WHEN $3::bigint IS NULL THEN assigned_at ELSE NOW() END
      WHERE id = $1
    `,
    [requestId, input.departmentId, input.assignedTo],
  );
}

export async function updateRequestStatus(
  client: PoolClient,
  requestId: number,
  input: {
    status: RequestRecord["status"];
    resolutionSummary?: string | null;
  },
) {
  await client.query(
    `
      UPDATE requests
      SET
        status = $2::varchar(24),
        resolution_summary = COALESCE($3, resolution_summary),
        in_progress_at = CASE
          WHEN $2::varchar(24) = 'in_progress' AND in_progress_at IS NULL THEN NOW()
          ELSE in_progress_at
        END,
        resolved_at = CASE
          WHEN $2::varchar(24) = 'resolved' THEN NOW()
          ELSE resolved_at
        END,
        closed_at = CASE
          WHEN $2::varchar(24) = 'closed' THEN NOW()
          ELSE closed_at
        END
      WHERE id = $1
    `,
    [requestId, input.status, input.resolutionSummary ?? null],
  );
}

export async function insertComment(
  client: PoolClient,
  input: {
    requestId: number;
    userId: number;
    body: string;
    imageUrl?: string | null;
    isInternal: boolean;
  },
) {
  const result = await client.query<{ id: number }>(
    `
      INSERT INTO request_comments (request_id, user_id, body, image_url, is_internal)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING id
    `,
    [
      input.requestId,
      input.userId,
      input.body,
      input.imageUrl ?? null,
      input.isInternal,
    ],
  );

  return result.rows[0];
}

export async function listRequestComments(requestId: number) {
  return query<{
    id: number;
    body: string;
    imageUrl: string | null;
    isInternal: boolean;
    createdAt: string;
    author: { id: number | null; name: string | null; email: string | null };
  }>(
    `
      SELECT
        rc.id,
        rc.body,
        rc.image_url AS "imageUrl",
        rc.is_internal AS "isInternal",
        rc.created_at AS "createdAt",
        json_build_object(
          'id', u.id,
          'name', CASE WHEN u.id IS NULL THEN NULL ELSE u.first_name || ' ' || u.last_name END,
          'email', u.email
        ) AS author
      FROM request_comments rc
      LEFT JOIN users u ON u.id = rc.user_id
      WHERE rc.request_id = $1
      ORDER BY rc.created_at DESC
    `,
    [requestId],
  );
}

export async function findRequestByIdOrCode(identifier: string) {
  const isNumericId = /^\d+$/.test(identifier);
  const rows = await query<RequestRecord>(
    `${REQUEST_SELECT} WHERE ${isNumericId ? "r.id = $1" : "r.request_code = $1"} LIMIT 1`,
    [isNumericId ? Number(identifier) : identifier],
  );

  return rows[0] ?? null;
}

export async function listRequests(input: {
  whereSql: string;
  params: unknown[];
  limit: number;
  offset: number;
}) {
  const data = await query<RequestRecord>(
    `
      ${REQUEST_SELECT}
      ${input.whereSql}
      ORDER BY
        CASE r.priority
          WHEN 'high' THEN 1
          WHEN 'medium' THEN 2
          ELSE 3
        END,
        r.created_at DESC
      LIMIT $${input.params.length + 1}
      OFFSET $${input.params.length + 2}
    `,
    [...input.params, input.limit, input.offset],
  );

  const countRows = await query<{ total: number }>(
    `
      SELECT COUNT(*)::int AS total
      FROM requests r
      JOIN service_categories sc ON sc.id = r.category_id
      LEFT JOIN departments d ON d.id = r.department_id
      JOIN users citizen ON citizen.id = r.citizen_id
      LEFT JOIN users assignee ON assignee.id = r.assigned_to
      ${input.whereSql}
    `,
    input.params,
  );

  return {
    data,
    total: countRows[0]?.total ?? 0,
  };
}

export async function getPublicRequestByCode(requestCode: string) {
  const rows = await query<{
    requestCode: string;
    title: string;
    description: string;
    status: string;
    priority: string;
    addressLine: string;
    submittedAt: string;
    resolvedAt: string | null;
    closedAt: string | null;
    departmentName: string | null;
    categoryName: string;
  }>(
    `
      SELECT
        r.request_code AS "requestCode",
        r.title,
        r.description,
        r.status,
        r.priority,
        r.address_line AS "addressLine",
        r.submitted_at AS "submittedAt",
        r.resolved_at AS "resolvedAt",
        r.closed_at AS "closedAt",
        d.name AS "departmentName",
        sc.name AS "categoryName"
      FROM requests r
      JOIN service_categories sc ON sc.id = r.category_id
      LEFT JOIN departments d ON d.id = r.department_id
      WHERE r.request_code = $1
      LIMIT 1
    `,
    [requestCode],
  );

  return rows[0] ?? null;
}

export async function getPublicStats() {
  const rows = await query<{
    totalRequests: number;
    openRequests: number;
    resolvedThisWeek: number;
  }>(
    `
      SELECT
        COUNT(*)::int AS "totalRequests",
        COUNT(*) FILTER (WHERE status <> 'closed')::int AS "openRequests",
        COUNT(*) FILTER (
          WHERE resolved_at >= NOW() - INTERVAL '7 days'
        )::int AS "resolvedThisWeek"
      FROM requests
    `,
  );

  return rows[0] ?? { totalRequests: 0, openRequests: 0, resolvedThisWeek: 0 };
}
