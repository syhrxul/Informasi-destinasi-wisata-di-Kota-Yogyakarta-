import { NextRequest, NextResponse } from "next/server";
import type { DestinationFilters } from "@/lib/api";
import { demoListDestinations } from "@/lib/demo-data";

const BACKEND_URL = "http://localhost:3001";

function readNumber(value: string | null): number | undefined {
  if (!value) return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function readFilters(request: NextRequest): DestinationFilters {
  const params = request.nextUrl.searchParams;
  const kind = params.get("kind");
  const filters: DestinationFilters = {
    q: params.get("q") ?? undefined,
    category: params.get("category") ?? undefined,
    location: params.get("location") ?? undefined,
    minPrice: readNumber(params.get("minPrice")),
    maxPrice: readNumber(params.get("maxPrice")),
    facility: params.get("facility") ?? undefined,
    accessibility: params.get("accessibility") ?? undefined,
    page: readNumber(params.get("page")),
    limit: readNumber(params.get("limit")),
  };

  if (kind === "attraction" || kind === "tourism_village") {
    filters.kind = kind;
  }

  return filters;
}

export async function GET(request: NextRequest) {
  try {
    const upstream = await fetch(
      `${BACKEND_URL}/api/v1/destinations${request.nextUrl.search}`,
      { cache: "no-store" }
    );

    if (upstream.ok) {
      return new NextResponse(await upstream.text(), {
        status: upstream.status,
        headers: { "content-type": "application/json" },
      });
    }
  } catch {
    // Backend unavailable: serve the bundled demo catalog.
  }

  return NextResponse.json(demoListDestinations(readFilters(request)));
}
