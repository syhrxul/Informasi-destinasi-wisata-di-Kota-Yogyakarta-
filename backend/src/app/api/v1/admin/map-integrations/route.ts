import { requireRoles } from "@/lib/auth";
import { listMapIntegrations, setMapIntegration } from "@/lib/map-integrations";
import { ManagementError } from "@/lib/management";

export async function GET() {
  const auth = await requireRoles(["system_admin"]);
  if (auth.response) return auth.response;

  try {
    return Response.json({ items: await listMapIntegrations() }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ error: "service_unavailable" }, { status: 503 });
  }
}

export async function PUT(request: Request) {
  const auth = await requireRoles(["system_admin"]);
  if (auth.response) return auth.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "invalid_json" }, { status: 400 });
  }

  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return Response.json({ error: "invalid_integration" }, { status: 400 });
  }
  const input = body as Record<string, unknown>;
  if (input.provider !== "google_maps" && input.provider !== "mapbox") {
    return Response.json({ error: "provider harus google_maps atau mapbox." }, { status: 400 });
  }
  if (typeof input.apiKey !== "string") {
    return Response.json({ error: "apiKey wajib diisi." }, { status: 400 });
  }

  try {
    await setMapIntegration(input.provider, input.apiKey, auth.user.id);
    return Response.json({ provider: input.provider, configured: true });
  } catch (error) {
    if (error instanceof ManagementError) {
      return Response.json({ error: "integration_update_failed", message: error.message }, { status: error.status });
    }
    return Response.json({ error: "service_unavailable" }, { status: 503 });
  }
}
