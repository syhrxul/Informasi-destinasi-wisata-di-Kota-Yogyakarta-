import { NextRequest, NextResponse } from "next/server";

const BACKEND_URL = "http://localhost:3001";

export async function GET(request: NextRequest) {
  try {
    const upstream = await fetch(`${BACKEND_URL}/api/v1/auth/me`, {
      cache: "no-store",
      headers: {
        cookie: request.headers.get("cookie") ?? "",
      },
    });

    if (upstream.ok) {
      return new NextResponse(await upstream.text(), {
        status: upstream.status,
        headers: { "content-type": "application/json" },
      });
    }
  } catch {
    // Backend unavailable: treat the visitor as anonymous.
  }

  return NextResponse.json({ user: null });
}
