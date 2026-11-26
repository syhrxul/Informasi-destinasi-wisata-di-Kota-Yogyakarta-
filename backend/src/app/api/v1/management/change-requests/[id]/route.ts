import { requireRoles } from "@/lib/auth";
import { ManagementError, reviewDestinationChange } from "@/lib/management";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await requireRoles(["tourism_officer", "system_admin"]);
  if (auth.response) return auth.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "invalid_json" }, { status: 400 });
  }

  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return Response.json({ error: "invalid_review" }, { status: 400 });
  }
  const input = body as Record<string, unknown>;
  if (input.decision !== "approve" && input.decision !== "reject") {
    return Response.json({ error: "decision harus approve atau reject." }, { status: 400 });
  }
  if (input.reviewNote !== undefined && input.reviewNote !== null && typeof input.reviewNote !== "string") {
    return Response.json({ error: "reviewNote harus berupa teks." }, { status: 400 });
  }
  const reviewNote = typeof input.reviewNote === "string" ? input.reviewNote.trim() : null;
  if (reviewNote && reviewNote.length > 1000) {
    return Response.json({ error: "reviewNote maksimal 1000 karakter." }, { status: 400 });
  }

  const { id } = await params;
  try {
    const result = await reviewDestinationChange(id, input.decision, reviewNote, auth.user.id);
    return Response.json(result);
  } catch (error) {
    if (error instanceof ManagementError) {
      return Response.json({ error: "review_failed", message: error.message }, { status: error.status });
    }
    return Response.json({ error: "service_unavailable" }, { status: 503 });
  }
}
