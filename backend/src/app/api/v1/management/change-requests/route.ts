import { requireRoles } from "@/lib/auth";
import {
  listDestinationChangeRequests,
  ManagementError,
  submitDestinationChange,
} from "@/lib/management";

export async function GET(request: Request) {
  const auth = await requireRoles(["destination_manager", "tourism_officer", "system_admin"]);
  if (auth.response) return auth.response;

  const status = new URL(request.url).searchParams.get("status") ?? "pending";
  try {
    const items = await listDestinationChangeRequests(auth.user.id, auth.user.role, status);
    return Response.json({ items }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (error instanceof ManagementError) {
      return Response.json({ error: "invalid_request", message: error.message }, { status: error.status });
    }
    return Response.json({ error: "service_unavailable" }, { status: 503 });
  }
}

export async function POST(request: Request) {
  const auth = await requireRoles(["destination_manager"]);
  if (auth.response) return auth.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "invalid_json" }, { status: 400 });
  }

  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return Response.json({ error: "invalid_change_request" }, { status: 400 });
  }

  const input = body as Record<string, unknown>;
  const destinationId = input.destinationId;
  if (destinationId !== undefined && destinationId !== null && typeof destinationId !== "string") {
    return Response.json({ error: "destinationId must be a string or null." }, { status: 400 });
  }

  try {
    const id = await submitDestinationChange(input.proposedData, destinationId ?? null, auth.user.id);
    return Response.json({ id, status: "pending" }, { status: 201 });
  } catch (error) {
    if (error instanceof ManagementError) {
      return Response.json({ error: "change_request_rejected", message: error.message }, { status: error.status });
    }
    return Response.json({ error: "service_unavailable" }, { status: 503 });
  }
}
