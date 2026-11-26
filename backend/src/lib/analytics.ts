import type { AuthenticatedUser } from "@/lib/auth";
import type { DestinationRecommendation } from "@/lib/recommendations";
import { getDatabasePool } from "@/lib/db";

export async function recordSearchAnalytics(user: AuthenticatedUser | null, categorySlug?: string) {
  await getDatabasePool().execute(
    `INSERT INTO analytics_events (event_type, user_id, category_slug)
     VALUES ('search', ?, ?)`,
    [user?.id ?? null, categorySlug ?? null],
  );
}

export async function recordRecommendationAnalytics(
  user: AuthenticatedUser | null,
  categorySlugs: string[],
  recommendations: DestinationRecommendation[],
) {
  const events = [
    ...categorySlugs.map((categorySlug) => ({
      userId: user?.id ?? null,
      categorySlug,
      destinationId: null,
      kind: null,
      alternative: false,
    })),
    ...recommendations.map(({ destination }) => ({
      userId: user?.id ?? null,
      categorySlug: null,
      destinationId: destination.id,
      kind: destination.kind,
      alternative: destination.isAlternative,
    })),
  ];
  if (!events.length) return;

  const placeholders = events.map(() => "('recommendation', ?, ?, ?, ?, ?)").join(", ");
  const values = events.flatMap((event) => [
    event.userId,
    event.categorySlug,
    event.destinationId,
    event.kind,
    event.alternative,
  ]);
  await getDatabasePool().execute(
    `INSERT INTO analytics_events
     (event_type, user_id, category_slug, destination_id, kind_snapshot, alternative_snapshot)
     VALUES ${placeholders}`,
    values,
  );
}
