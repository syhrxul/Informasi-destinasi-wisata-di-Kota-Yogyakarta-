import { randomUUID } from "node:crypto";
import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { getDatabasePool, withTransaction } from "@/lib/db";
import { writeAuditLog } from "@/lib/audit";

export class ItineraryError extends Error {
  constructor(message: string, readonly status: number) { super(message); }
}

type ItineraryRow = RowDataPacket & {
  id: string; title: string; startDate: string | null; endDate: string | null;
  dailyBudgetIdr: number | null; createdAt: Date; updatedAt: Date;
};

export async function listItineraries(ownerId: string) {
  const [rows] = await getDatabasePool().execute<ItineraryRow[]>(
    `SELECT i.id, i.title, DATE_FORMAT(i.start_date, '%Y-%m-%d') AS startDate, DATE_FORMAT(i.end_date, '%Y-%m-%d') AS endDate,
            i.daily_budget_idr AS dailyBudgetIdr, i.created_at AS createdAt, i.updated_at AS updatedAt,
            COUNT(s.destination_id) AS stopCount
     FROM itineraries i LEFT JOIN itinerary_stops s ON s.itinerary_id = i.id
     WHERE i.owner_user_id = ? GROUP BY i.id ORDER BY i.updated_at DESC`, [ownerId]);
  return rows;
}

export async function getItinerary(ownerId: string, itineraryId: string) {
  const [rows] = await getDatabasePool().execute<ItineraryRow[]>(
    `SELECT id, title, DATE_FORMAT(start_date, '%Y-%m-%d') AS startDate, DATE_FORMAT(end_date, '%Y-%m-%d') AS endDate,
            daily_budget_idr AS dailyBudgetIdr, created_at AS createdAt, updated_at AS updatedAt
     FROM itineraries WHERE id = ? AND owner_user_id = ? LIMIT 1`, [itineraryId, ownerId]);
  if (!rows[0]) throw new ItineraryError("Itinerary tidak ditemukan.", 404);
  const [stops] = await getDatabasePool().execute<(RowDataPacket & {
    destinationId: string; slug: string; name: string; kind: string; address: string;
    ticketPriceIdr: number | null; visitDurationMinutes: number | null; latitude: number | null; longitude: number | null;
    sequenceNumber: number;
  })[]>(
    `SELECT d.id AS destinationId, d.slug, d.name, d.kind, d.address,
            d.ticket_price_idr AS ticketPriceIdr, d.visit_duration_minutes AS visitDurationMinutes,
            d.latitude, d.longitude, s.sequence_number AS sequenceNumber
     FROM itinerary_stops s JOIN destinations d ON d.id = s.destination_id
     WHERE s.itinerary_id = ? ORDER BY s.sequence_number`, [itineraryId]);
  const costKnown = stops.every((s) => s.ticketPriceIdr !== null);
  const durationKnown = stops.every((s) => s.visitDurationMinutes !== null);
  return {
    ...rows[0], stops,
    estimatesComplete: costKnown && durationKnown,
    totalEstimatedCostIdr: costKnown ? stops.reduce((sum, s) => sum + Number(s.ticketPriceIdr), 0) : null,
    totalDurationMinutes: durationKnown ? stops.reduce((sum, s) => sum + Number(s.visitDurationMinutes), 0) : null,
    routeStatus: "map_provider_not_configured",
  };
}

function parseInput(value: unknown, partial = false) {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return null;
  const input = value as Record<string, unknown>;
  const result: { title?: string; startDate?: string | null; endDate?: string | null; dailyBudgetIdr?: number | null } = {};
  if (!partial || "title" in input) {
    if (typeof input.title !== "string" || input.title.trim().length < 1 || input.title.trim().length > 160) return null;
    result.title = input.title.trim();
  }
  for (const key of ["startDate", "endDate"] as const) {
    if (key in input || !partial) {
      const v = input[key];
      if (v !== null && (typeof v !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(v))) return null;
      if (typeof v === "string") {
        const parsed = new Date(`${v}T00:00:00.000Z`);
        if (Number.isNaN(parsed.valueOf()) || parsed.toISOString().slice(0, 10) !== v) return null;
      }
      result[key] = v as string | null;
    }
  }
  if ("dailyBudgetIdr" in input || !partial) {
    const v = input.dailyBudgetIdr;
    if (v !== null && (!Number.isSafeInteger(v) || Number(v) < 0 || Number(v) > 2_000_000_000)) return null;
    result.dailyBudgetIdr = v as number | null;
  }
  if (result.startDate && result.endDate && result.endDate < result.startDate) return null;
  return Object.keys(result).length ? result : null;
}

export async function createItinerary(ownerId: string, value: unknown) {
  const data = parseInput(value);
  if (!data) throw new ItineraryError("Data itinerary tidak valid.", 400);
  const id = randomUUID();
  await withTransaction(async (connection) => {
    await connection.query<ResultSetHeader>(
      "INSERT INTO itineraries (id, owner_user_id, title, start_date, end_date, daily_budget_idr) VALUES (?, ?, ?, ?, ?, ?)",
      [id, ownerId, data.title, data.startDate, data.endDate, data.dailyBudgetIdr]);
    await writeAuditLog(connection, { actorUserId: ownerId, action: "itinerary.created", entityType: "itinerary", entityId: id });
  });
  return id;
}

export async function updateItinerary(ownerId: string, itineraryId: string, value: unknown) {
  const data = parseInput(value, true);
  if (!data) throw new ItineraryError("Data itinerary tidak valid.", 400);
  await withTransaction(async (connection) => {
    const [rows] = await connection.execute<RowDataPacket[]>(
      "SELECT id, DATE_FORMAT(start_date, '%Y-%m-%d') AS startDate, DATE_FORMAT(end_date, '%Y-%m-%d') AS endDate FROM itineraries WHERE id = ? AND owner_user_id = ? FOR UPDATE", [itineraryId, ownerId]);
    if (!rows.length) throw new ItineraryError("Itinerary tidak ditemukan.", 404);
    const startDate = data.startDate === undefined ? rows[0].startDate : data.startDate;
    const endDate = data.endDate === undefined ? rows[0].endDate : data.endDate;
    if (startDate && endDate && String(endDate).slice(0, 10) < String(startDate).slice(0, 10)) {
      throw new ItineraryError("endDate tidak boleh sebelum startDate.", 400);
    }
    const fields = Object.keys(data);
    const columns: Record<string, string> = { title: "title", startDate: "start_date", endDate: "end_date", dailyBudgetIdr: "daily_budget_idr" };
    await connection.query<ResultSetHeader>(`UPDATE itineraries SET ${fields.map((f) => `${columns[f]} = ?`).join(", ")} WHERE id = ?`, [...fields.map((f) => (data as Record<string, unknown>)[f]), itineraryId]);
    await writeAuditLog(connection, { actorUserId: ownerId, action: "itinerary.updated", entityType: "itinerary", entityId: itineraryId });
  });
}

export async function deleteItinerary(ownerId: string, itineraryId: string) {
  await withTransaction(async (connection) => {
    const [result] = await connection.execute<ResultSetHeader>("DELETE FROM itineraries WHERE id = ? AND owner_user_id = ?", [itineraryId, ownerId]);
    if (result.affectedRows === 0) throw new ItineraryError("Itinerary tidak ditemukan.", 404);
    await writeAuditLog(connection, { actorUserId: ownerId, action: "itinerary.deleted", entityType: "itinerary", entityId: itineraryId });
  });
}

export async function replaceItineraryStops(ownerId: string, itineraryId: string, destinationIds: unknown) {
  if (!Array.isArray(destinationIds) || destinationIds.length > 30 || destinationIds.some((id) => typeof id !== "string" || id.length > 36) || new Set(destinationIds).size !== destinationIds.length) {
    throw new ItineraryError("destinationIds harus daftar ID unik, maksimal 30 destinasi.", 400);
  }
  await withTransaction(async (connection) => {
    const [itineraries] = await connection.execute<RowDataPacket[]>("SELECT id FROM itineraries WHERE id = ? AND owner_user_id = ? FOR UPDATE", [itineraryId, ownerId]);
    if (!itineraries.length) throw new ItineraryError("Itinerary tidak ditemukan.", 404);
    if (destinationIds.length) {
      const marks = destinationIds.map(() => "?").join(",");
      const [destinations] = await connection.execute<RowDataPacket[]>(`SELECT id FROM destinations WHERE id IN (${marks}) AND status = 'published' AND verification = 'verified'`, destinationIds as string[]);
      if (destinations.length !== destinationIds.length) throw new ItineraryError("Setiap destinasi harus terbit dan terverifikasi.", 422);
    }
    await connection.execute("DELETE FROM itinerary_stops WHERE itinerary_id = ?", [itineraryId]);
    for (let index = 0; index < destinationIds.length; index++) {
      await connection.execute("INSERT INTO itinerary_stops (itinerary_id, destination_id, sequence_number) VALUES (?, ?, ?)", [itineraryId, destinationIds[index], index + 1]);
    }
    await connection.execute("UPDATE itineraries SET updated_at = CURRENT_TIMESTAMP WHERE id = ?", [itineraryId]);
    await writeAuditLog(connection, { actorUserId: ownerId, action: "itinerary.stops_reordered", entityType: "itinerary", entityId: itineraryId, metadata: { stopCount: destinationIds.length } });
  });
}
