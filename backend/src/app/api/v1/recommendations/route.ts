import { findRecommendationCandidates } from "@/lib/destinations";
import { parseTravelPreferences, rankRecommendations } from "@/lib/recommendations";
import { getCurrentUser } from "@/lib/auth";
import { recordRecommendationAnalytics } from "@/lib/analytics";

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "invalid_json" }, { status: 400 });
  }

  const parsed = parseTravelPreferences(body);
  if (!parsed.ok) {
    return Response.json(
      { error: "invalid_preferences", message: parsed.message },
      { status: 400 },
    );
  }

  try {
    const candidates = await findRecommendationCandidates(parsed.preferences, parsed.limit);
    const recommendations = rankRecommendations(
      candidates,
      parsed.preferences,
      parsed.limit,
    );
    try {
      await recordRecommendationAnalytics(
        await getCurrentUser(),
        parsed.preferences.interests,
        recommendations,
      );
    } catch {
      // Recommendations are returned even if an analytics event cannot be recorded.
    }

    return Response.json(
      {
        preferences: parsed.preferences,
        count: recommendations.length,
        recommendations,
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return Response.json({ error: "database_unavailable" }, { status: 503 });
  }
}
