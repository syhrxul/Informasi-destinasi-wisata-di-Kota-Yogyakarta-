import { requireRoles } from "@/lib/auth";
import { UserManagementError, updateManagedUser } from "@/lib/user-management";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await requireRoles(["system_admin"]);
  if (auth.response) return auth.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "invalid_json" }, { status: 400 });
  }

  const { id } = await params;
  try {
    const user = await updateManagedUser(id, body, auth.user.id);
    return Response.json({ user });
  } catch (error) {
    if (error instanceof UserManagementError) {
      return Response.json({ error: "user_update_failed", message: error.message }, { status: error.status });
    }
    return Response.json({ error: "service_unavailable" }, { status: 503 });
  }
}
