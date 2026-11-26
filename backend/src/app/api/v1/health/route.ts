export async function GET() {
  return Response.json(
    {
      status: "ok",
      service: "yogyakarta-tourism-api",
      checks: {
        application: "ok",
        database: "not_configured",
      },
    },
    {
      headers: {
        "Cache-Control": "no-store",
      },
    },
  );
}
