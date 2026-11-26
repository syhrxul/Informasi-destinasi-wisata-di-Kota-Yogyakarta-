import { requireRoles } from "@/lib/auth";
import { createItinerary, ItineraryError, listItineraries } from "@/lib/itineraries";

export async function GET() {
  const auth = await requireRoles(["tourist"]);
  if (auth.response) return auth.response;
  try { return Response.json({ items: await listItineraries(auth.user.id) }, { headers: { "Cache-Control": "no-store" } }); }
  catch { return Response.json({ error: "service_unavailable" }, { status: 503 }); }
}

export async function POST(request: Request) {
  const auth = await requireRoles(["tourist"]);
  if (auth.response) return auth.response;
  let body: unknown;
  try { body = await request.json(); } catch { return Response.json({ error: "invalid_json" }, { status: 400 }); }
  const declaredLength = Number(request.headers.get("content-length") ?? 0);
  if (declaredLength > 16_384) return Response.json({ error: "payload_too_large" }, { status: 413 });
  try {
    const id = await createItinerary(auth.user.id, body);
    return Response.json({ id }, { status: 201 });
  } catch (error) {
    if (error instanceof ItineraryError) return Response.json({ error: "invalid_itinerary", message: error.message }, { status: error.status });
    return Response.json({ error: "service_unavailable" }, { status: 503 });
  }
}
