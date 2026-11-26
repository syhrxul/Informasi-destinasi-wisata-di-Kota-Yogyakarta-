import type { RowDataPacket } from "mysql2";
import { getDatabasePool } from "@/lib/db";
import { createUserSession } from "@/lib/auth";
import { verifyPassword } from "@/lib/passwords";
import type { UserRole } from "@/lib/auth";

interface LoginRow extends RowDataPacket {
  id: string;
  full_name: string;
  email: string;
  role: UserRole;
  status: "active" | "disabled";
  password_salt: Buffer;
  password_hash: Buffer;
}

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "invalid_json" }, { status: 400 });
  }

  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return Response.json({ error: "invalid_credentials" }, { status: 400 });
  }

  const input = body as Record<string, unknown>;
  const email = typeof input.email === "string" ? input.email.trim().toLowerCase() : "";
  const password = typeof input.password === "string" ? input.password : "";

  if (!email || email.length > 254 || !password || Buffer.byteLength(password, "utf8") > 128) {
    return Response.json({ error: "invalid_credentials" }, { status: 400 });
  }

  try {
    const [rows] = await getDatabasePool().execute<LoginRow[]>(
      `SELECT id, full_name, email, role, status, password_salt, password_hash
       FROM users WHERE email = ? LIMIT 1`,
      [email],
    );
    const user = rows[0];

    if (!user || user.status !== "active" || !(await verifyPassword(password, user.password_salt, user.password_hash))) {
      return Response.json({ error: "invalid_credentials" }, { status: 401 });
    }

    await createUserSession(user.id);
    await getDatabasePool().execute(
      `INSERT INTO audit_logs (actor_user_id, action, entity_type, entity_id, metadata)
       VALUES (?, 'account.login', 'user', ?, JSON_OBJECT('role', ?))`,
      [user.id, user.id, user.role],
    );

    return Response.json(
      {
        user: { id: user.id, fullName: user.full_name, email: user.email, role: user.role },
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return Response.json({ error: "service_unavailable" }, { status: 503 });
  }
}
