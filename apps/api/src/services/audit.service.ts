import type { PoolClient } from "pg";

export async function createAuditLog(
  client: PoolClient,
  input: {
    requestId?: number | null;
    userId?: number | null;
    action: string;
    entityType?: string;
    entityId: string;
    oldValue?: unknown;
    newValue?: unknown;
    metadata?: unknown;
  },
) {
  await client.query(
    `
      INSERT INTO audit_logs (
        request_id,
        user_id,
        action,
        entity_type,
        entity_id,
        old_value,
        new_value,
        metadata
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, COALESCE($8::jsonb, '{}'::jsonb))
    `,
    [
      input.requestId ?? null,
      input.userId ?? null,
      input.action,
      input.entityType ?? "request",
      input.entityId,
      input.oldValue ? JSON.stringify(input.oldValue) : null,
      input.newValue ? JSON.stringify(input.newValue) : null,
      input.metadata ? JSON.stringify(input.metadata) : null,
    ],
  );
}
