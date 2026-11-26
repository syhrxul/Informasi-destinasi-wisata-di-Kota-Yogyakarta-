import { getDestinationBySlug } from "@/lib/destinations";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;

  try {
    const destination = await getDestinationBySlug(slug);

    if (!destination) {
      return Response.json({ error: "destination_not_found" }, { status: 404 });
    }

    return Response.json(destination, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ error: "database_unavailable" }, { status: 503 });
  }
}
