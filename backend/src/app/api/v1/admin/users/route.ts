import { requireRoles } from "@/lib/auth";
import { UserManagementError, createManagedUser, listUsers } from "@/lib/user-management";

function readPageParameter(value: string | null, fallback: number) {
  if (value === null) return fallback;
  if (!/^\d+$/.test(value)) return null;
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) ? parsed : null;
}

export async function GET(request: Request) {
  const auth = await requireRoles(["system_admin"]);
  if (auth.response) return auth.response;

  const params = new URL(request.url).searchParams;
  const page = readPageParameter(params.get("page"), 1);
  const limit = readPageParameter(params.get("limit"), 50);
  if (page === null || limit === null || page < 1 || limit < 1 || limit > 100) {
    return Response.json({ error: "page/limit tidak valid." }, { status: 400 });
  }

  try {
    return Response.json(await listUsers(page, limit), { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ error: "service_unavailable" }, { status: 503 });
  }
}

export async function POST(request: Request) {
  const auth = await requireRoles(["system_admin"]);
  if (auth.response) return auth.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "invalid_json" }, { status: 400 });
  }

  try {
    const user = await createManagedUser(body, auth.user.id);
    return Response.json({ user }, { status: 201 });
  } catch (error) {
    if (error instanceof UserManagementError) {
      return Response.json({ error: "user_creation_failed", message: error.message }, { status: error.status });
    }
    if (typeof error === "object" && error !== null && "code" in error && error.code === "ER_DUP_ENTRY") {
      return Response.json({ error: "email_already_registered" }, { status: 409 });
    }
    return Response.json({ error: "service_unavailable" }, { status: 503 });
  }
}
