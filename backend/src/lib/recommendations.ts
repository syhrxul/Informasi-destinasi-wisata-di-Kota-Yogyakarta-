import type { Destination } from "@/lib/destinations";

export type TravelPreferences = {
  interests: string[];
  maxBudgetIdr: number;
  maxDurationMinutes: number;
  accessibilityRequirements: string[];
};

export type DestinationRecommendation = {
  destination: Destination;
  score: number;
  reasons: string[];
};

export type RecommendationCandidate = Pick<
  Destination,
  "id" | "slug" | "name" | "kind" | "ticketPriceIdr" | "visitDurationMinutes" | "isAlternative"
> & { matchingInterestCount: number };

function scoreDestination(destination: Destination, preferences: TravelPreferences) {
  const matchingCategories = destination.categories.filter((category) =>
    preferences.interests.includes(category.slug),
  );
  const price = destination.ticketPriceIdr ?? 0;
  const duration = destination.visitDurationMinutes ?? 0;
  const budgetFit = preferences.maxBudgetIdr > 0
    ? (preferences.maxBudgetIdr - price) / preferences.maxBudgetIdr
    : 0;
  const durationFit =
    (preferences.maxDurationMinutes - duration) / preferences.maxDurationMinutes;

  return {
    matchingCategories,
    score:
      matchingCategories.length * 100 +
      (destination.kind === "tourism_village" ? 30 : 0) +
      (destination.isAlternative ? 20 : 0) +
      Math.max(0, budgetFit) * 10 +
      Math.max(0, durationFit) * 5,
  };
}

function scoreCandidate(candidate: RecommendationCandidate, preferences: TravelPreferences) {
  const price = candidate.ticketPriceIdr ?? 0;
  const duration = candidate.visitDurationMinutes ?? 0;
  const budgetFit = preferences.maxBudgetIdr > 0
    ? (preferences.maxBudgetIdr - price) / preferences.maxBudgetIdr
    : 0;
  const durationFit = (preferences.maxDurationMinutes - duration) / preferences.maxDurationMinutes;

  return candidate.matchingInterestCount * 100 +
    (candidate.kind === "tourism_village" ? 30 : 0) +
    (candidate.isAlternative ? 20 : 0) +
    Math.max(0, budgetFit) * 10 +
    Math.max(0, durationFit) * 5;
}

export function selectRecommendationIds(
  candidates: RecommendationCandidate[],
  preferences: TravelPreferences,
  limit: number,
) {
  const ranked = candidates.map((candidate) => ({
    candidate,
    score: scoreCandidate(candidate, preferences),
  })).sort((a, b) =>
    b.score - a.score ||
    (a.candidate.ticketPriceIdr ?? 0) - (b.candidate.ticketPriceIdr ?? 0) ||
    a.candidate.name.localeCompare(b.candidate.name, "id"),
  );

  const selected: typeof ranked = [];
  const selectedSlugs = new Set<string>();
  for (const isPriorityChoice of [
    (candidate: RecommendationCandidate) => candidate.kind === "tourism_village",
    (candidate: RecommendationCandidate) => candidate.isAlternative,
  ]) {
    const choice = ranked.find(({ candidate }) =>
      isPriorityChoice(candidate) && !selectedSlugs.has(candidate.slug),
    );
    if (choice && selected.length < limit) {
      selected.push(choice);
      selectedSlugs.add(choice.candidate.slug);
    }
  }

  for (const item of ranked) {
    if (selected.length >= limit) break;
    if (selectedSlugs.has(item.candidate.slug)) continue;
    selected.push(item);
    selectedSlugs.add(item.candidate.slug);
  }

  return selected.sort((a, b) =>
    b.score - a.score || a.candidate.name.localeCompare(b.candidate.name, "id"),
  ).map(({ candidate }) => candidate.id);
}

function explanationFor(
  destination: Destination,
  preferences: TravelPreferences,
  matchingCategories: Destination["categories"],
) {
  const reasons = matchingCategories.length
    ? [`Sesuai minat: ${matchingCategories.map((category) => category.name).join(", ")}`]
    : [];

  if (destination.ticketPriceIdr !== null) {
    reasons.push(`Harga tiket Rp${destination.ticketPriceIdr.toLocaleString("id-ID")} memenuhi batas anggaran`);
  }

  if (destination.visitDurationMinutes !== null) {
    reasons.push(`Durasi kunjungan ${destination.visitDurationMinutes} menit sesuai waktu yang tersedia`);
  }

  if (destination.kind === "tourism_village") {
    reasons.push("Memperkenalkan kampung wisata sebagai pilihan kunjungan");
  }

  if (destination.isAlternative) {
    reasons.push("Termasuk destinasi alternatif");
  }

  if (preferences.accessibilityRequirements.length > 0) {
    reasons.push(`Memenuhi kebutuhan aksesibilitas: ${preferences.accessibilityRequirements.join(", ")}`);
  }

  return reasons;
}

export function rankRecommendations(
  candidates: Destination[],
  preferences: TravelPreferences,
  limit: number,
): DestinationRecommendation[] {
  const ranked = candidates
    .map((destination) => {
      const { matchingCategories, score } = scoreDestination(destination, preferences);

      return {
        destination,
        score: Math.round(score * 100) / 100,
        reasons: explanationFor(destination, preferences, matchingCategories),
      };
    })
    .sort((a, b) =>
      b.score - a.score ||
      (a.destination.ticketPriceIdr ?? 0) - (b.destination.ticketPriceIdr ?? 0) ||
      a.destination.name.localeCompare(b.destination.name, "id"),
    );

  const selected: DestinationRecommendation[] = [];
  const selectedSlugs = new Set<string>();

  // Reserve space for eligible villages and alternative destinations to support variety.
  for (const isPriorityChoice of [
    (destination: Destination) => destination.kind === "tourism_village",
    (destination: Destination) => destination.isAlternative,
  ]) {
    const recommendation = ranked.find(
      (candidate) =>
        isPriorityChoice(candidate.destination) &&
        !selectedSlugs.has(candidate.destination.slug),
    );

    if (recommendation && selected.length < limit) {
      selected.push(recommendation);
      selectedSlugs.add(recommendation.destination.slug);
    }
  }

  for (const recommendation of ranked) {
    if (selected.length >= limit) break;
    if (selectedSlugs.has(recommendation.destination.slug)) continue;

    selected.push(recommendation);
    selectedSlugs.add(recommendation.destination.slug);
  }

  return selected.sort((a, b) =>
    b.score - a.score || a.destination.name.localeCompare(b.destination.name, "id"),
  );
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

export function parseTravelPreferences(value: unknown):
  | { ok: true; preferences: TravelPreferences; limit: number }
  | { ok: false; message: string } {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return { ok: false, message: "Body request harus berupa objek JSON." };
  }

  const body = value as Record<string, unknown>;
  const interests = body.interests;
  const accessibilityRequirements = body.accessibilityRequirements ?? [];
  const maxBudgetIdr = body.maxBudgetIdr;
  const maxDurationMinutes = body.maxDurationMinutes;
  const limit = body.limit ?? 10;

  if (
    !isStringArray(interests) ||
    interests.length < 1 ||
    interests.length > 10 ||
    interests.some((interest) => !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(interest))
  ) {
    return { ok: false, message: "interests harus berisi 1–10 slug kategori yang valid." };
  }

  if (!Number.isSafeInteger(maxBudgetIdr) || (maxBudgetIdr as number) < 0) {
    return { ok: false, message: "maxBudgetIdr harus berupa bilangan bulat rupiah 0 atau lebih." };
  }

  if (
    !Number.isSafeInteger(maxDurationMinutes) ||
    (maxDurationMinutes as number) < 1 ||
    (maxDurationMinutes as number) > 10_080
  ) {
    return { ok: false, message: "maxDurationMinutes harus berada pada rentang 1–10080." };
  }

  if (
    !isStringArray(accessibilityRequirements) ||
    accessibilityRequirements.length > 20 ||
    accessibilityRequirements.some((item) => item.trim().length === 0 || item.length > 80)
  ) {
    return { ok: false, message: "accessibilityRequirements berisi label aksesibilitas yang tidak valid." };
  }

  if (!Number.isSafeInteger(limit) || (limit as number) < 1 || (limit as number) > 20) {
    return { ok: false, message: "limit harus berada pada rentang 1–20." };
  }

  return {
    ok: true,
    preferences: {
      interests: [...new Set(interests)],
      maxBudgetIdr: maxBudgetIdr as number,
      maxDurationMinutes: maxDurationMinutes as number,
      accessibilityRequirements: [...new Set(accessibilityRequirements.map((item) => item.trim()))],
    },
    limit: limit as number,
  };
}
