import { requireRoles } from "@/lib/auth";
import { createCategory, listCategories, ManagementError } from "@/lib/management";

export async function GET() {
  try {
    return Response.json({ items: await listCategories() }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ error: "service_unavailable" }, { status: 503 });
  }
}

export async function POST(request: Request) {
  const auth = await requireRoles(["tourism_officer", "system_admin"]);
  if (auth.response) return auth.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "invalid_json" }, { status: 400 });
  }

  try {
    const category = await createCategory(body, auth.user.id);
    return Response.json(category, { status: 201 });
  } catch (error) {
    if (error instanceof ManagementError) {
      return Response.json({ error: "invalid_category", message: error.message }, { status: error.status });
    }
    if (typeof error === "object" && error !== null && "code" in error && error.code === "ER_DUP_ENTRY") {
      return Response.json({ error: "category_already_exists" }, { status: 409 });
    }
    return Response.json({ error: "service_unavailable" }, { status: 503 });
  }
}
