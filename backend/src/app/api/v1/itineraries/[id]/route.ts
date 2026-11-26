import { requireRoles } from "@/lib/auth";
import { deleteItinerary, getItinerary, ItineraryError, updateItinerary } from "@/lib/itineraries";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Context) {
  const auth = await requireRoles(["tourist"]);
  if (auth.response) return auth.response;
  try { return Response.json(await getItinerary(auth.user.id, (await params).id), { headers: { "Cache-Control": "no-store" } }); }
  catch (error) {
    if (error instanceof ItineraryError) return Response.json({ error: "itinerary_not_found" }, { status: error.status });
    return Response.json({ error: "service_unavailable" }, { status: 503 });
  }
}

export async function PATCH(request: Request, { params }: Context) {
  const auth = await requireRoles(["tourist"]);
  if (auth.response) return auth.response;
  let body: unknown;
  try { body = await request.json(); } catch { return Response.json({ error: "invalid_json" }, { status: 400 }); }
  const declaredLength = Number(request.headers.get("content-length") ?? 0);
  if (declaredLength > 16_384) return Response.json({ error: "payload_too_large" }, { status: 413 });
  try { await updateItinerary(auth.user.id, (await params).id, body); return Response.json({ updated: true }); }
  catch (error) {
    if (error instanceof ItineraryError) return Response.json({ error: "invalid_itinerary", message: error.message }, { status: error.status });
    return Response.json({ error: "service_unavailable" }, { status: 503 });
  }
}

export async function DELETE(_request: Request, { params }: Context) {
  const auth = await requireRoles(["tourist"]);
  if (auth.response) return auth.response;
  try { await deleteItinerary(auth.user.id, (await params).id); return new Response(null, { status: 204 }); }
  catch (error) {
    if (error instanceof ItineraryError) return Response.json({ error: "itinerary_not_found" }, { status: error.status });
    return Response.json({ error: "service_unavailable" }, { status: 503 });
  }
}
