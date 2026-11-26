import { requireRoles } from "@/lib/auth";
import {
  createManagedDestination,
  listStaffDestinations,
  ManagementError,
} from "@/lib/management";

const STAFF_ROLES = ["tourism_officer", "system_admin"] as const;

export async function GET() {
  try {
    const auth = await requireRoles(STAFF_ROLES);
    if (auth.response) return auth.response;
    return Response.json({ items: await listStaffDestinations() }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ error: "service_unavailable" }, { status: 503 });
  }
}

export async function POST(request: Request) {
  const auth = await requireRoles(STAFF_ROLES);
  if (auth.response) return auth.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "invalid_json" }, { status: 400 });
  }

  try {
    const id = await createManagedDestination(body, auth.user.id);
    return Response.json({ id, status: "published", verification: "verified" }, { status: 201 });
  } catch (error) {
    if (error instanceof ManagementError) {
      return Response.json({ error: "invalid_destination", message: error.message }, { status: error.status });
    }
    if (typeof error === "object" && error !== null && "code" in error && error.code === "ER_DUP_ENTRY") {
      return Response.json({ error: "destination_slug_already_exists" }, { status: 409 });
    }
    return Response.json({ error: "service_unavailable" }, { status: 503 });
  }
}
