import type { PoolClient } from "pg";
import { query } from "../config/database.js";

const USER_SELECT = `
  SELECT
    u.id,
    u.first_name AS "firstName",
    u.last_name AS "lastName",
    u.email,
    u.password_hash AS "passwordHash",
    u.phone,
    u.avatar_url AS "avatarUrl",
    u.is_active AS "isActive",
    u.department_id AS "departmentId",
    d.name AS "departmentName",
    r.name AS role,
    u.created_at AS "createdAt",
    u.updated_at AS "updatedAt"
  FROM users u
  JOIN roles r ON r.id = u.role_id
  LEFT JOIN departments d ON d.id = u.department_id
`;

export type UserRecord = {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  passwordHash: string;
  phone: string | null;
  avatarUrl: string | null;
  isActive: boolean;
  departmentId: number | null;
  departmentName: string | null;
  role: "admin" | "staff" | "citizen";
  createdAt: string;
  updatedAt: string;
};

export async function findUserByEmail(email: string) {
  const rows = await query<UserRecord>(
    `${USER_SELECT} WHERE LOWER(u.email) = LOWER($1) LIMIT 1`,
    [email],
  );

  return rows[0] ?? null;
}

export async function findUserById(id: number) {
  const rows = await query<UserRecord>(`${USER_SELECT} WHERE u.id = $1 LIMIT 1`, [
    id,
  ]);

  return rows[0] ?? null;
}

export async function createCitizenUser(
  client: PoolClient,
  input: {
    firstName: string;
    lastName: string;
    email: string;
    passwordHash: string;
    phone?: string | null;
  },
) {
  const rows = await client.query<UserRecord>(
    `
      INSERT INTO users (
        role_id,
        first_name,
        last_name,
        email,
        password_hash,
        phone
      )
      VALUES (
        (SELECT id FROM roles WHERE name = 'citizen'),
        $1,
        $2,
        $3,
        $4,
        $5
      )
      RETURNING
        id,
        first_name AS "firstName",
        last_name AS "lastName",
        email,
        password_hash AS "passwordHash",
        phone,
        avatar_url AS "avatarUrl",
        is_active AS "isActive",
        department_id AS "departmentId",
        NULL::text AS "departmentName",
        'citizen'::text AS role,
        created_at AS "createdAt",
        updated_at AS "updatedAt"
    `,
    [
      input.firstName,
      input.lastName,
      input.email,
      input.passwordHash,
      input.phone ?? null,
    ],
  );

  return rows.rows[0];
}

export async function listUsers() {
  return query<
    Omit<UserRecord, "passwordHash"> & { openRequestCount: number }
  >(
    `
      SELECT
        u.id,
        u.first_name AS "firstName",
        u.last_name AS "lastName",
        u.email,
        u.phone,
        u.avatar_url AS "avatarUrl",
        u.is_active AS "isActive",
        u.department_id AS "departmentId",
        d.name AS "departmentName",
        r.name AS role,
        u.created_at AS "createdAt",
        u.updated_at AS "updatedAt",
        COUNT(req.id) FILTER (
          WHERE req.status IN ('submitted', 'assigned', 'in_progress', 'resolved')
        )::int AS "openRequestCount"
      FROM users u
      JOIN roles r ON r.id = u.role_id
      LEFT JOIN departments d ON d.id = u.department_id
      LEFT JOIN requests req ON req.assigned_to = u.id
      GROUP BY u.id, d.name, r.name
      ORDER BY r.name, u.last_name, u.first_name
    `,
  );
}
