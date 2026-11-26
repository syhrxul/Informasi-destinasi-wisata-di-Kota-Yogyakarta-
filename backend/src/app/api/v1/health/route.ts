export async function GET() {
  let databaseStatus: "ok" | "unavailable";

  try {
    const { getDatabasePool } = await import("@/lib/db");
    await getDatabasePool().query("SELECT 1");
    databaseStatus = "ok";
  } catch {
    databaseStatus = "unavailable";
  }

  const healthy = databaseStatus === "ok";

  return Response.json(
    {
      status: healthy ? "ok" : "degraded",
      service: "yogyakarta-tourism-api",
      checks: {
        application: "ok",
        database: databaseStatus,
      },
    },
    {
      status: healthy ? 200 : 503,
      headers: {
        "Cache-Control": "no-store",
      },
    },
  );
}
