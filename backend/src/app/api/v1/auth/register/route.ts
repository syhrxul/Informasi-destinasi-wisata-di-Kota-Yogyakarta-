import { randomUUID } from "node:crypto";
import { hashPassword } from "@/lib/passwords";
import { withTransaction } from "@/lib/db";
import { writeAuditLog } from "@/lib/audit";
import { createUserSession } from "@/lib/auth";

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "invalid_json" }, { status: 400 });
  }

  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return Response.json({ error: "invalid_registration" }, { status: 400 });
  }

  const input = body as Record<string, unknown>;
  const fullName = typeof input.fullName === "string" ? input.fullName.trim() : "";
  const email = typeof input.email === "string" ? input.email.trim().toLowerCase() : "";
  const password = typeof input.password === "string" ? input.password : "";

  if (fullName.length < 2 || fullName.length > 160) {
    return Response.json({ error: "fullName harus berisi 2–160 karakter." }, { status: 400 });
  }

  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return Response.json({ error: "email tidak valid." }, { status: 400 });
  }

  if (password.length < 12 || Buffer.byteLength(password, "utf8") > 128) {
    return Response.json({ error: "password harus 12–128 byte." }, { status: 400 });
  }

  const { salt, hash } = await hashPassword(password);
  const userId = randomUUID();

  try {
    await withTransaction(async (connection) => {
      await connection.execute(
        `INSERT INTO users (id, full_name, email, password_salt, password_hash, role)
         VALUES (?, ?, ?, ?, ?, 'tourist')`,
        [userId, fullName, email, salt, hash],
      );
      await writeAuditLog(connection, {
        actorUserId: userId,
        action: "account.registered",
        entityType: "user",
        entityId: userId,
        metadata: { role: "tourist" },
      });
    });

    await createUserSession(userId);
    return Response.json(
      { user: { id: userId, fullName, email, role: "tourist" } },
      { status: 201, headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "ER_DUP_ENTRY") {
      return Response.json({ error: "email_already_registered" }, { status: 409 });
    }
    return Response.json({ error: "service_unavailable" }, { status: 503 });
  }
}
