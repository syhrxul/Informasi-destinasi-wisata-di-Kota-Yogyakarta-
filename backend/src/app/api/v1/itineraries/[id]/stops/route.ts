import { requireRoles } from "@/lib/auth";
import { ItineraryError, replaceItineraryStops } from "@/lib/itineraries";

type Context = { params: Promise<{ id: string }> };

export async function PUT(request: Request, { params }: Context) {
  const auth = await requireRoles(["tourist"]);
  if (auth.response) return auth.response;
  let body: unknown;
  try { body = await request.json(); } catch { return Response.json({ error: "invalid_json" }, { status: 400 }); }
  const declaredLength = Number(request.headers.get("content-length") ?? 0);
  if (declaredLength > 16_384) return Response.json({ error: "payload_too_large" }, { status: 413 });
  const destinationIds = typeof body === "object" && body !== null && !Array.isArray(body)
    ? (body as Record<string, unknown>).destinationIds : undefined;
  try {
    await replaceItineraryStops(auth.user.id, (await params).id, destinationIds);
    return Response.json({ updated: true, stopCount: Array.isArray(destinationIds) ? destinationIds.length : 0 });
  } catch (error) {
    if (error instanceof ItineraryError) return Response.json({ error: "invalid_stops", message: error.message }, { status: error.status });
    return Response.json({ error: "service_unavailable" }, { status: 503 });
  }
}
