import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import type { RowDataPacket } from "mysql2";
import { getDatabasePool } from "@/lib/db";

export const SESSION_COOKIE_NAME = "yogya_tourism_session";
export const SESSION_LIFETIME_SECONDS = 12 * 60 * 60;

export const USER_ROLES = [
  "tourist",
  "destination_manager",
  "tourism_officer",
  "tourism_head",
  "system_admin",
] as const;

export type UserRole = (typeof USER_ROLES)[number];

export type AuthenticatedUser = {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
};

interface AuthUserRow extends RowDataPacket {
  id: string;
  full_name: string;
  email: string;
  role: UserRole;
}

export function hashSessionToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export async function getSessionToken() {
  const cookieStore = await cookies();
  return cookieStore.get(SESSION_COOKIE_NAME)?.value ?? null;
}

export async function getCurrentUser(): Promise<AuthenticatedUser | null> {
  const token = await getSessionToken();
  if (!token) return null;

  const [rows] = await getDatabasePool().execute<AuthUserRow[]>(
    `SELECT u.id, u.full_name, u.email, u.role
     FROM user_sessions AS s
     INNER JOIN users AS u ON u.id = s.user_id
     WHERE s.token_hash = ? AND s.revoked_at IS NULL
       AND s.expires_at > CURRENT_TIMESTAMP AND u.status = 'active'
     LIMIT 1`,
    [hashSessionToken(token)],
  );

  const row = rows[0];
  return row
    ? { id: row.id, fullName: row.full_name, email: row.email, role: row.role }
    : null;
}

export async function requireRoles(roles: readonly UserRole[]) {
  let user: AuthenticatedUser | null;
  try {
    user = await getCurrentUser();
  } catch {
    return {
      user: null,
      response: Response.json({ error: "service_unavailable" }, { status: 503 }),
    };
  }

  if (!user) {
    return {
      user: null,
      response: Response.json({ error: "authentication_required" }, { status: 401 }),
    };
  }

  if (!roles.includes(user.role)) {
    return {
      user: null,
      response: Response.json({ error: "role_not_allowed" }, { status: 403 }),
    };
  }

  return { user, response: null };
}

export async function createUserSession(userId: string) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_LIFETIME_SECONDS * 1000);

  await getDatabasePool().execute(
    "INSERT INTO user_sessions (user_id, token_hash, expires_at) VALUES (?, ?, ?)",
    [userId, hashSessionToken(token), expiresAt],
  );

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: SESSION_LIFETIME_SECONDS,
  });
}

export async function revokeCurrentSession() {
  const token = await getSessionToken();
  if (token) {
    await getDatabasePool().execute(
      "UPDATE user_sessions SET revoked_at = CURRENT_TIMESTAMP WHERE token_hash = ? AND revoked_at IS NULL",
      [hashSessionToken(token)],
    );
  }

  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}
