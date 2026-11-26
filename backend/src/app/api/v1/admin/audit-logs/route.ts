import { requireRoles } from "@/lib/auth";
import { listAuditLogs } from "@/lib/user-management";

export async function GET(request: Request) {
  const auth = await requireRoles(["system_admin"]);
  if (auth.response) return auth.response;

  const params = new URL(request.url).searchParams;
  const rawPage = params.get("page") ?? "1";
  const rawLimit = params.get("limit") ?? "50";
  if (!/^\d+$/.test(rawPage) || !/^\d+$/.test(rawLimit)) {
    return Response.json({ error: "page/limit harus berupa bilangan bulat." }, { status: 400 });
  }
  const page = Number(rawPage);
  const limit = Number(rawLimit);
  if (!Number.isSafeInteger(page) || page < 1 || !Number.isSafeInteger(limit) || limit < 1 || limit > 100) {
    return Response.json({ error: "page/limit di luar rentang." }, { status: 400 });
  }

  try {
    return Response.json(await listAuditLogs(page, limit), { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ error: "service_unavailable" }, { status: 503 });
  }
}
