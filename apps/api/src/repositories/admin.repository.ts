import { query } from "../config/database.js";

export async function getAnalyticsSnapshot() {
  const [
    summaryRows,
    categoryRows,
    departmentRows,
    statusRows,
    trendRows,
  ] = await Promise.all([
    query<{
      totalRequests: number;
      openRequests: number;
      closedRequests: number;
      avgResolutionHours: number | null;
      overdueRequests: number;
    }>(
      `
        SELECT
          COUNT(*)::int AS "totalRequests",
          COUNT(*) FILTER (
            WHERE status IN ('submitted', 'assigned', 'in_progress', 'resolved')
          )::int AS "openRequests",
          COUNT(*) FILTER (WHERE status = 'closed')::int AS "closedRequests",
          ROUND(
            AVG(EXTRACT(EPOCH FROM (resolved_at - submitted_at)) / 3600)::numeric,
            2
          ) AS "avgResolutionHours",
          COUNT(*) FILTER (
            WHERE due_at IS NOT NULL
              AND due_at < NOW()
              AND status NOT IN ('resolved', 'closed')
          )::int AS "overdueRequests"
        FROM requests
      `,
    ),
    query<{ label: string; value: number }>(
      `
        SELECT sc.name AS label, COUNT(r.id)::int AS value
        FROM service_categories sc
        LEFT JOIN requests r ON r.category_id = sc.id
        GROUP BY sc.name
        ORDER BY value DESC, label
      `,
    ),
    query<{ label: string; value: number }>(
      `
        SELECT d.name AS label, COUNT(r.id)::int AS value
        FROM departments d
        LEFT JOIN requests r ON r.department_id = d.id
        GROUP BY d.name
        ORDER BY value DESC, label
      `,
    ),
    query<{ label: string; value: number }>(
      `
        SELECT status AS label, COUNT(*)::int AS value
        FROM requests
        GROUP BY status
        ORDER BY label
      `,
    ),
    query<{ label: string; value: number }>(
      `
        SELECT
          TO_CHAR(day_series.day, 'Mon DD') AS label,
          COUNT(r.id)::int AS value
        FROM generate_series(
          DATE_TRUNC('day', NOW()) - INTERVAL '6 days',
          DATE_TRUNC('day', NOW()),
          INTERVAL '1 day'
        ) AS day_series(day)
        LEFT JOIN requests r
          ON DATE_TRUNC('day', r.created_at) = day_series.day
        GROUP BY day_series.day
        ORDER BY day_series.day
      `,
    ),
  ]);

  return {
    summary: summaryRows[0],
    byCategory: categoryRows,
    byDepartment: departmentRows,
    byStatus: statusRows,
    trend: trendRows,
  };
}
