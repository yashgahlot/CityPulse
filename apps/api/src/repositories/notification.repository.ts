import type { PoolClient } from "pg";
import { query } from "../config/database.js";

export async function createNotifications(
  client: PoolClient,
  notifications: Array<{
    userId: number;
    requestId?: number | null;
    type: string;
    title: string;
    message: string;
  }>,
) {
  for (const notification of notifications) {
    await client.query(
      `
        INSERT INTO notifications (user_id, request_id, type, title, message)
        VALUES ($1, $2, $3, $4, $5)
      `,
      [
        notification.userId,
        notification.requestId ?? null,
        notification.type,
        notification.title,
        notification.message,
      ],
    );
  }
}

export async function listNotificationsByUserId(userId: number) {
  return query<{
    id: number;
    type: string;
    title: string;
    message: string;
    isRead: boolean;
    readAt: string | null;
    createdAt: string;
    requestId: number | null;
    requestCode: string | null;
  }>(
    `
      SELECT
        n.id,
        n.type,
        n.title,
        n.message,
        n.is_read AS "isRead",
        n.read_at AS "readAt",
        n.created_at AS "createdAt",
        n.request_id AS "requestId",
        r.request_code AS "requestCode"
      FROM notifications n
      LEFT JOIN requests r ON r.id = n.request_id
      WHERE n.user_id = $1
      ORDER BY n.created_at DESC
    `,
    [userId],
  );
}

export async function markNotificationRead(userId: number, notificationId: number) {
  const rows = await query<{
    id: number;
    isRead: boolean;
  }>(
    `
      UPDATE notifications
      SET is_read = TRUE, read_at = NOW()
      WHERE id = $1 AND user_id = $2
      RETURNING id, is_read AS "isRead"
    `,
    [notificationId, userId],
  );

  return rows[0] ?? null;
}
