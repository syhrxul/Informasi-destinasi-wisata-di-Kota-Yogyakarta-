import { requireRoles } from "@/lib/auth";
import {
  archiveManagedDestination,
  ManagementError,
  replaceManagedDestination,
} from "@/lib/management";

const STAFF_ROLES = ["tourism_officer", "system_admin"] as const;

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await requireRoles(STAFF_ROLES);
  if (auth.response) return auth.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "invalid_json" }, { status: 400 });
  }

  const { id } = await params;
  try {
    await replaceManagedDestination(id, body, auth.user.id);
    return Response.json({ id, status: "published", verification: "verified" });
  } catch (error) {
    if (error instanceof ManagementError) {
      return Response.json({ error: "destination_update_failed", message: error.message }, { status: error.status });
    }
    if (typeof error === "object" && error !== null && "code" in error && error.code === "ER_DUP_ENTRY") {
      return Response.json({ error: "destination_slug_already_exists" }, { status: 409 });
    }
    return Response.json({ error: "service_unavailable" }, { status: 503 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await requireRoles(STAFF_ROLES);
  if (auth.response) return auth.response;

  const { id } = await params;
  try {
    await archiveManagedDestination(id, auth.user.id);
    return new Response(null, { status: 204 });
  } catch (error) {
    if (error instanceof ManagementError) {
      return Response.json({ error: "destination_archive_failed", message: error.message }, { status: error.status });
    }
    return Response.json({ error: "service_unavailable" }, { status: 503 });
  }
}
