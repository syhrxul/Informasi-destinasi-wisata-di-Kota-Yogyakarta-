import { revokeCurrentSession } from "@/lib/auth";

export async function POST() {
  try {
    await revokeCurrentSession();
    return new Response(null, { status: 204 });
  } catch {
    return Response.json({ error: "service_unavailable" }, { status: 503 });
  }
}
