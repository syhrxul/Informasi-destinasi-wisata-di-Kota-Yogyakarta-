import { requireRoles } from "@/lib/auth";
import { getDatabasePool } from "@/lib/db";

export async function GET() {
  const auth = await requireRoles(["system_admin"]);
  if (auth.response) return auth.response;

  try {
    await getDatabasePool().query("SELECT 1");
    const memory = process.memoryUsage();
    return Response.json(
      {
        status: "ok",
        database: "ok",
        uptimeSeconds: Math.floor(process.uptime()),
        nodeVersion: process.version,
        memoryBytes: {
          rss: memory.rss,
          heapUsed: memory.heapUsed,
          heapTotal: memory.heapTotal,
        },
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return Response.json(
      { status: "degraded", database: "unavailable" },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}
