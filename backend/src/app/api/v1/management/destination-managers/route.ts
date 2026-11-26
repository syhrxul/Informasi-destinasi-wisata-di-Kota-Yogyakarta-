import { requireRoles } from "@/lib/auth";
import { assignDestinationManager, ManagementError } from "@/lib/management";

export async function POST(request: Request) {
  const auth = await requireRoles(["tourism_officer", "system_admin"]);
  if (auth.response) return auth.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "invalid_json" }, { status: 400 });
  }

  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return Response.json({ error: "invalid_assignment" }, { status: 400 });
  }
  const input = body as Record<string, unknown>;
  if (typeof input.userId !== "string" || typeof input.destinationId !== "string") {
    return Response.json({ error: "userId dan destinationId wajib diisi." }, { status: 400 });
  }

  try {
    await assignDestinationManager(input.userId, input.destinationId, auth.user.id);
    return Response.json({ assigned: true });
  } catch (error) {
    if (error instanceof ManagementError) {
      return Response.json({ error: "assignment_failed", message: error.message }, { status: error.status });
    }
    return Response.json({ error: "service_unavailable" }, { status: 503 });
  }
}
