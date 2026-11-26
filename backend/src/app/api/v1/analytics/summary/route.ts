import type { RowDataPacket } from "mysql2";
import { requireRoles } from "@/lib/auth";
import { getDatabasePool } from "@/lib/db";

export async function GET(request: Request) {
  const auth = await requireRoles(["tourism_head", "tourism_officer", "system_admin"]);
  if (auth.response) return auth.response;

  const rawDays = new URL(request.url).searchParams.get("days") ?? "30";
  if (!/^\d+$/.test(rawDays) || Number(rawDays) < 1 || Number(rawDays) > 365) {
    return Response.json({ error: "days harus berada pada rentang 1–365." }, { status: 400 });
  }
  const days = Number(rawDays);
  const pool = getDatabasePool();

  try {
    const [totals] = await pool.execute<(RowDataPacket & { searches: number; recommendation_exposures: number })[]>(
      `SELECT
         SUM(event_type = 'search' AND category_slug IS NULL) AS searches,
         SUM(event_type = 'recommendation' AND destination_id IS NOT NULL) AS recommendation_exposures
       FROM analytics_events
       WHERE created_at >= CURRENT_TIMESTAMP - INTERVAL ? DAY`,
      [days],
    );
    const [preferenceTrends] = await pool.execute<RowDataPacket[]>(
      `SELECT category_slug AS categorySlug,
              SUM(event_type = 'search') AS searches,
              SUM(event_type = 'recommendation') AS recommendationRequests
       FROM analytics_events
       WHERE category_slug IS NOT NULL
         AND created_at >= CURRENT_TIMESTAMP - INTERVAL ? DAY
       GROUP BY category_slug
       ORDER BY recommendationRequests DESC, searches DESC
       LIMIT 20`,
      [days],
    );
    const [destinations] = await pool.execute<RowDataPacket[]>(
      `SELECT e.destination_id AS destinationId,
              COALESCE(d.name, '[destinasi dihapus]') AS name,
              e.kind_snapshot AS kind,
              e.alternative_snapshot AS isAlternative,
              COUNT(*) AS recommendationExposures
       FROM analytics_events AS e
       LEFT JOIN destinations AS d ON d.id = e.destination_id
       WHERE e.event_type = 'recommendation'
         AND e.destination_id IS NOT NULL
         AND e.created_at >= CURRENT_TIMESTAMP - INTERVAL ? DAY
       GROUP BY e.destination_id, d.name, e.kind_snapshot, e.alternative_snapshot
       ORDER BY recommendationExposures DESC, name ASC
       LIMIT 20`,
      [days],
    );
    const [exposure] = await pool.execute<(RowDataPacket & { alternative: number; tourism_village: number })[]>(
      `SELECT
         SUM(alternative_snapshot = 1) AS alternative,
         SUM(kind_snapshot = 'tourism_village') AS tourism_village
       FROM analytics_events
       WHERE event_type = 'recommendation'
         AND destination_id IS NOT NULL
         AND created_at >= CURRENT_TIMESTAMP - INTERVAL ? DAY`,
      [days],
    );

    return Response.json(
      {
        windowDays: days,
        totals: {
          searches: Number(totals[0].searches ?? 0),
          recommendationExposures: Number(totals[0].recommendation_exposures ?? 0),
        },
        preferenceTrends,
        recommendedDestinations: destinations,
        alternativeExposure: Number(exposure[0].alternative ?? 0),
        tourismVillageExposure: Number(exposure[0].tourism_village ?? 0),
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return Response.json({ error: "service_unavailable" }, { status: 503 });
  }
}
