import { NextRequest, NextResponse } from "next/server";
import { DEMO_CATEGORIES } from "@/lib/demo-data";

const BACKEND_URL = "http://localhost:3001";

export async function GET(request: NextRequest) {
  try {
    const upstream = await fetch(
      `${BACKEND_URL}/api/v1/categories${request.nextUrl.search}`,
      { cache: "no-store" }
    );

    if (upstream.ok) {
      return new NextResponse(await upstream.text(), {
        status: upstream.status,
        headers: { "content-type": "application/json" },
      });
    }
  } catch {
    // Backend unavailable: serve the bundled demo categories.
  }

  return NextResponse.json({ items: DEMO_CATEGORIES });
}
