import { listDestinations, type DestinationFilters, type DestinationKind } from "@/lib/destinations";
import { getCurrentUser } from "@/lib/auth";
import { recordSearchAnalytics } from "@/lib/analytics";

const MAX_FILTER_LENGTH = 120;

function readTextParameter(params: URLSearchParams, key: string) {
  const value = params.get(key)?.trim();
  if (!value) return undefined;
  return value.length <= MAX_FILTER_LENGTH ? value : null;
}

function readIntegerParameter(params: URLSearchParams, key: string) {
  const rawValue = params.get(key);
  if (rawValue === null) return undefined;
  if (!/^\d+$/.test(rawValue)) return null;

  const value = Number(rawValue);
  return Number.isSafeInteger(value) ? value : null;
}

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const q = readTextParameter(params, "q");
  const category = readTextParameter(params, "category");
  const location = readTextParameter(params, "location");
  const facility = readTextParameter(params, "facility");
  const accessibility = readTextParameter(params, "accessibility");
  const pageParameter = readIntegerParameter(params, "page");
  const limitParameter = readIntegerParameter(params, "limit");
  const page = pageParameter === undefined ? 1 : pageParameter;
  const limit = limitParameter === undefined ? 20 : limitParameter;
  const minPrice = readIntegerParameter(params, "minPrice");
  const maxPrice = readIntegerParameter(params, "maxPrice");
  const kind = params.get("kind");
  const openNow = params.get("openNow");

  const textFilters = [q, category, location, facility, accessibility];
  if (textFilters.includes(null)) {
    return Response.json({ error: "Filter teks terlalu panjang." }, { status: 400 });
  }

  if (
    page === null ||
    limit === null ||
    minPrice === null ||
    maxPrice === null ||
    page < 1 ||
    limit < 1 ||
    limit > 100 ||
    (minPrice !== undefined && minPrice < 0) ||
    (maxPrice !== undefined && maxPrice < 0) ||
    (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice)
  ) {
    return Response.json({ error: "Parameter halaman atau rentang harga tidak valid." }, { status: 400 });
  }

  if (kind !== null && kind !== "attraction" && kind !== "tourism_village") {
    return Response.json({ error: "kind harus attraction atau tourism_village." }, { status: 400 });
  }

  if (openNow !== null && openNow !== "true" && openNow !== "false") {
    return Response.json({ error: "openNow harus true atau false." }, { status: 400 });
  }

  const filters: DestinationFilters = {
    q: q ?? undefined,
    category: category ?? undefined,
    location: location ?? undefined,
    facility: facility ?? undefined,
    accessibility: accessibility ?? undefined,
    kind: kind ? (kind as DestinationKind) : undefined,
    openNow: openNow === null ? undefined : openNow === "true",
    page,
    limit,
    minPrice: minPrice ?? undefined,
    maxPrice: maxPrice ?? undefined,
  };

  try {
    const result = await listDestinations(filters);
    try {
      await recordSearchAnalytics(await getCurrentUser(), filters.category);
    } catch {
      // Public browsing remains available if reporting storage is temporarily unavailable.
    }
    return Response.json(result, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ error: "database_unavailable" }, { status: 503 });
  }
}
