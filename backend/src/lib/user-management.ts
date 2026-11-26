import { randomUUID } from "node:crypto";
import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { getDatabasePool, withTransaction } from "@/lib/db";
import { writeAuditLog } from "@/lib/audit";
import { USER_ROLES, type UserRole } from "@/lib/auth";
import { hashPassword } from "@/lib/passwords";

export class UserManagementError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

export async function listUsers(page = 1, limit = 50) {
  const offset = (page - 1) * limit;
  const pool = getDatabasePool();
  const [countRows] = await pool.query<(RowDataPacket & { total: number })[]>(
    "SELECT COUNT(*) AS total FROM users",
  );
  const [items] = await pool.execute<RowDataPacket[]>(
    `SELECT id, full_name AS fullName, email, role, status,
            created_at AS createdAt, updated_at AS updatedAt
     FROM users ORDER BY created_at DESC LIMIT ? OFFSET ?`,
    [limit, offset],
  );
  return { items, page, limit, total: Number(countRows[0].total) };
}

export async function createManagedUser(
  value: unknown,
  actorUserId: string,
) {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new UserManagementError("Data akun tidak valid.", 400);
  }
  const input = value as Record<string, unknown>;
  const fullName = typeof input.fullName === "string" ? input.fullName.trim() : "";
  const email = typeof input.email === "string" ? input.email.trim().toLowerCase() : "";
  const password = typeof input.password === "string" ? input.password : "";
  const role = input.role;

  if (!fullName || fullName.length > 160) throw new UserManagementError("fullName wajib diisi (maksimal 160 karakter).", 400);
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new UserManagementError("email tidak valid.", 400);
  }
  if (typeof role !== "string" || !USER_ROLES.includes(role as UserRole)) {
    throw new UserManagementError("role akun tidak valid.", 400);
  }
  if (password.length < 12 || Buffer.byteLength(password, "utf8") > 128) {
    throw new UserManagementError("password harus 12–128 byte.", 400);
  }

  const userId = randomUUID();
  const { salt, hash } = await hashPassword(password);
  await withTransaction(async (connection) => {
    await connection.execute(
      `INSERT INTO users (id, full_name, email, password_salt, password_hash, role)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [userId, fullName, email, salt, hash, role],
    );
    await writeAuditLog(connection, {
      actorUserId,
      action: "user.created",
      entityType: "user",
      entityId: userId,
      metadata: { role },
    });
  });
  return { id: userId, fullName, email, role, status: "active" };
}

export async function updateManagedUser(
  userId: string,
  value: unknown,
  actorUserId: string,
) {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new UserManagementError("Perubahan akun tidak valid.", 400);
  }
  const input = value as Record<string, unknown>;
  const updates: string[] = [];
  const values: Array<string | Buffer> = [];
  const metadata: Record<string, string> = {};

  if (input.role !== undefined) {
    if (typeof input.role !== "string" || !USER_ROLES.includes(input.role as UserRole)) {
      throw new UserManagementError("role akun tidak valid.", 400);
    }
    updates.push("role = ?");
    values.push(input.role);
    metadata.role = input.role;
  }

  if (input.status !== undefined) {
    if (input.status !== "active" && input.status !== "disabled") {
      throw new UserManagementError("status harus active atau disabled.", 400);
    }
    updates.push("status = ?");
    values.push(input.status);
    metadata.status = input.status;
  }

  if (typeof input.password === "string") {
    if (input.password.length < 12 || Buffer.byteLength(input.password, "utf8") > 128) {
      throw new UserManagementError("password harus 12–128 byte.", 400);
    }
    const { salt, hash } = await hashPassword(input.password);
    updates.push("password_salt = ?", "password_hash = ?");
    values.push(salt, hash);
    metadata.password = "reset";
  } else if (input.password !== undefined) {
    throw new UserManagementError("password harus berupa teks.", 400);
  }

  if (!updates.length) throw new UserManagementError("Isi role, status, atau password yang ingin diubah.", 400);
  if (userId === actorUserId && (metadata.status === "disabled" || metadata.role !== undefined)) {
    throw new UserManagementError("Akun admin yang sedang dipakai tidak dapat dinonaktifkan atau diubah rolenya.", 409);
  }

  await withTransaction(async (connection) => {
    const [users] = await connection.execute<RowDataPacket[]>("SELECT id, role, status FROM users WHERE id = ? FOR UPDATE", [userId]);
    if (!users.length) throw new UserManagementError("Akun tidak ditemukan.", 404);
    if (userId !== actorUserId && users[0].role === "system_admin" &&
      ((metadata.status === "disabled" && users[0].status !== "disabled") ||
       (metadata.role !== undefined && metadata.role !== "system_admin"))) {
      const [[count]] = await connection.query<(RowDataPacket & { total: number })[]>(
        "SELECT COUNT(*) AS total FROM users WHERE role = 'system_admin' AND status = 'active'",
      );
      if (Number(count.total) <= 1) throw new UserManagementError("Admin aktif terakhir tidak dapat dinonaktifkan atau diturunkan rolenya.", 409);
    }
    await connection.execute<ResultSetHeader>(
      `UPDATE users SET ${updates.join(", ")} WHERE id = ?`,
      [...values, userId],
    );
    if (metadata.status === "disabled" || metadata.role !== undefined || metadata.password === "reset") {
      await connection.execute(
        "UPDATE user_sessions SET revoked_at = CURRENT_TIMESTAMP WHERE user_id = ? AND revoked_at IS NULL",
        [userId],
      );
    }
    await writeAuditLog(connection, {
      actorUserId,
      action: "user.updated",
      entityType: "user",
      entityId: userId,
      metadata,
    });
  });

  return { id: userId, ...metadata };
}

export async function listAuditLogs(page = 1, limit = 50) {
  const offset = (page - 1) * limit;
  const pool = getDatabasePool();
  const [countRows] = await pool.query<(RowDataPacket & { total: number })[]>(
    "SELECT COUNT(*) AS total FROM audit_logs",
  );
  const [items] = await pool.execute<RowDataPacket[]>(
    `SELECT l.id, l.actor_user_id AS actorUserId, u.full_name AS actorName,
            l.action, l.entity_type AS entityType, l.entity_id AS entityId,
            l.metadata, l.created_at AS createdAt
     FROM audit_logs AS l LEFT JOIN users AS u ON u.id = l.actor_user_id
     ORDER BY l.created_at DESC LIMIT ? OFFSET ?`,
    [limit, offset],
  );
  return { items, page, limit, total: Number(countRows[0].total) };
}
