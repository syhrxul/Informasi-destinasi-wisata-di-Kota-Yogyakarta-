import { randomUUID } from "node:crypto";
import type { PoolConnection, ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { getDatabasePool, withTransaction } from "@/lib/db";
import { writeAuditLog } from "@/lib/audit";
import { parseDestinationData, type DestinationWriteData } from "@/lib/destination-validation";
import { getCachedRead, invalidateCachedReads } from "@/lib/read-cache";

export class ManagementError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

async function replaceCategoryLinks(
  connection: PoolConnection,
  destinationId: string,
  categorySlugs: string[],
) {
  if (categorySlugs.length > 0) {
    const placeholders = categorySlugs.map(() => "?").join(", ");
    const [categories] = await connection.execute<(RowDataPacket & { id: string; slug: string })[]>(
      `SELECT id, slug FROM destination_categories WHERE slug IN (${placeholders})`,
      categorySlugs,
    );
    const found = new Set(categories.map((category) => category.slug));
    if (found.size !== categorySlugs.length) {
      throw new ManagementError("Satu atau beberapa kategori belum terdaftar.", 422);
    }
  }

  await connection.execute("DELETE FROM destination_category_links WHERE destination_id = ?", [destinationId]);
  for (const slug of categorySlugs) {
    await connection.execute(
      `INSERT INTO destination_category_links (destination_id, category_id)
       SELECT ?, id FROM destination_categories WHERE slug = ?`,
      [destinationId, slug],
    );
  }
}

async function insertDestination(
  connection: PoolConnection,
  data: DestinationWriteData,
  actorUserId: string,
) {
  const id = randomUUID();
  await connection.execute(
    `INSERT INTO destinations (
      id, slug, name, kind, summary, description, address, photo_urls,
      latitude, longitude, ticket_price_idr, visit_duration_minutes,
      opening_hours, facilities, accessibility_features, is_alternative,
      popularity_level, status, verification
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'published', 'verified')`,
    [
      id,
      data.slug,
      data.name,
      data.kind,
      data.summary,
      data.description,
      data.address,
      JSON.stringify(data.photoUrls),
      data.latitude,
      data.longitude,
      data.ticketPriceIdr,
      data.visitDurationMinutes,
      JSON.stringify(data.openingHours),
      JSON.stringify(data.facilities),
      JSON.stringify(data.accessibilityFeatures),
      data.isAlternative,
      data.popularityLevel,
    ],
  );
  await replaceCategoryLinks(connection, id, data.categories);
  await writeAuditLog(connection, {
    actorUserId,
    action: "destination.created_and_verified",
    entityType: "destination",
    entityId: id,
  });
  return id;
}

async function updateDestination(
  connection: PoolConnection,
  id: string,
  data: DestinationWriteData,
  actorUserId: string,
) {
  const [result] = await connection.execute<ResultSetHeader>(
    `UPDATE destinations SET
      slug = ?, name = ?, kind = ?, summary = ?, description = ?, address = ?, photo_urls = ?,
      latitude = ?, longitude = ?, ticket_price_idr = ?, visit_duration_minutes = ?,
      opening_hours = ?, facilities = ?, accessibility_features = ?, is_alternative = ?,
      popularity_level = ?, status = 'published', verification = 'verified'
     WHERE id = ?`,
    [
      data.slug,
      data.name,
      data.kind,
      data.summary,
      data.description,
      data.address,
      JSON.stringify(data.photoUrls),
      data.latitude,
      data.longitude,
      data.ticketPriceIdr,
      data.visitDurationMinutes,
      JSON.stringify(data.openingHours),
      JSON.stringify(data.facilities),
      JSON.stringify(data.accessibilityFeatures),
      data.isAlternative,
      data.popularityLevel,
      id,
    ],
  );

  if (result.affectedRows === 0) throw new ManagementError("Destinasi tidak ditemukan.", 404);
  await replaceCategoryLinks(connection, id, data.categories);
  await writeAuditLog(connection, {
    actorUserId,
    action: "destination.updated_and_verified",
    entityType: "destination",
    entityId: id,
  });
}

export async function createManagedDestination(value: unknown, actorUserId: string) {
  const parsed = parseDestinationData(value);
  if (!parsed.ok) throw new ManagementError(parsed.message, 400);

  const id = await withTransaction((connection) => insertDestination(connection, parsed.data, actorUserId));
  invalidateCachedReads();
  return id;
}

export async function replaceManagedDestination(id: string, value: unknown, actorUserId: string) {
  const parsed = parseDestinationData(value);
  if (!parsed.ok) throw new ManagementError(parsed.message, 400);

  await withTransaction((connection) => updateDestination(connection, id, parsed.data, actorUserId));
  invalidateCachedReads();
}

export async function archiveManagedDestination(id: string, actorUserId: string) {
  await withTransaction(async (connection) => {
    const [result] = await connection.execute<ResultSetHeader>(
      `UPDATE destinations SET status = 'archived', verification = 'verified' WHERE id = ?`,
      [id],
    );
    if (result.affectedRows === 0) throw new ManagementError("Destinasi tidak ditemukan.", 404);
    await writeAuditLog(connection, {
      actorUserId,
      action: "destination.archived",
      entityType: "destination",
      entityId: id,
    });
  });
  invalidateCachedReads();
}

export async function submitDestinationChange(
  value: unknown,
  destinationId: string | null,
  managerUserId: string,
) {
  const parsed = parseDestinationData(value);
  if (!parsed.ok) throw new ManagementError(parsed.message, 400);

  const requestId = randomUUID();
  await withTransaction(async (connection) => {
    if (destinationId) {
      const [assignments] = await connection.execute<RowDataPacket[]>(
        `SELECT 1 FROM destination_manager_assignments
         WHERE user_id = ? AND destination_id = ? LIMIT 1`,
        [managerUserId, destinationId],
      );
      if (!assignments.length) throw new ManagementError("Akun ini tidak ditugaskan ke destinasi tersebut.", 403);

      const [destinations] = await connection.execute<RowDataPacket[]>(
        "SELECT id FROM destinations WHERE id = ? LIMIT 1",
        [destinationId],
      );
      if (!destinations.length) throw new ManagementError("Destinasi tidak ditemukan.", 404);
    }

    await connection.execute(
      `INSERT INTO destination_change_requests
       (id, destination_id, request_kind, proposed_data, submitted_by_user_id)
       VALUES (?, ?, ?, ?, ?)`,
      [requestId, destinationId, destinationId ? "update" : "create", JSON.stringify(parsed.data), managerUserId],
    );
    await writeAuditLog(connection, {
      actorUserId: managerUserId,
      action: "destination_change.submitted",
      entityType: "destination_change_request",
      entityId: requestId,
      metadata: { destinationId, requestKind: destinationId ? "update" : "create" },
    });
  });
  return requestId;
}

export async function listDestinationChangeRequests(actorUserId: string, role: string, status = "pending") {
  if (!["pending", "approved", "rejected", "all"].includes(status)) {
    throw new ManagementError("Status permintaan tidak valid.", 400);
  }

  const clauses: string[] = [];
  const values: string[] = [];
  if (status !== "all") {
    clauses.push("r.status = ?");
    values.push(status);
  }
  if (role === "destination_manager") {
    clauses.push("r.submitted_by_user_id = ?");
    values.push(actorUserId);
  } else if (role === "tourism_officer") {
    clauses.push("r.submitted_by_user_id <> ?");
    values.push(actorUserId);
  }

  const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
  const [rows] = await getDatabasePool().execute(
    `SELECT r.id, r.destination_id AS destinationId, r.request_kind AS requestKind,
            r.proposed_data AS proposedData, r.status, r.review_note AS reviewNote,
            r.submitted_at AS submittedAt, r.reviewed_at AS reviewedAt,
            submitter.full_name AS submittedBy,
            reviewer.full_name AS reviewedBy,
            d.name AS destinationName
     FROM destination_change_requests AS r
     INNER JOIN users AS submitter ON submitter.id = r.submitted_by_user_id
     LEFT JOIN users AS reviewer ON reviewer.id = r.reviewed_by_user_id
     LEFT JOIN destinations AS d ON d.id = r.destination_id
     ${where}
    ORDER BY r.submitted_at DESC
     LIMIT 100`,
    values,
  );

  return rows;
}

export async function reviewDestinationChange(
  requestId: string,
  decision: "approve" | "reject",
  reviewNote: string | null,
  reviewerUserId: string,
) {
  const result = await withTransaction(async (connection) => {
    const [requests] = await connection.execute<(RowDataPacket & {
      id: string;
      destination_id: string | null;
      request_kind: "create" | "update";
      proposed_data: unknown;
      status: "pending" | "approved" | "rejected";
    })[]>(
      `SELECT id, destination_id, request_kind, proposed_data, status, submitted_by_user_id
       FROM destination_change_requests WHERE id = ? FOR UPDATE`,
      [requestId],
    );
    const change = requests[0];
    if (!change) throw new ManagementError("Permintaan tidak ditemukan.", 404);
    if (change.status !== "pending") throw new ManagementError("Permintaan ini sudah ditinjau.", 409);
    if (change.submitted_by_user_id === reviewerUserId) {
      throw new ManagementError("Pengaju tidak dapat meninjau permintaannya sendiri.", 403);
    }

    let approvedDestinationId = change.destination_id;
    if (decision === "approve") {
      const proposedData =
        typeof change.proposed_data === "string"
          ? JSON.parse(change.proposed_data)
          : change.proposed_data;
      const parsed = parseDestinationData(proposedData);
      if (!parsed.ok) throw new ManagementError("Data usulan sudah tidak valid.", 422);

      if (change.request_kind === "create") {
        approvedDestinationId = await insertDestination(connection, parsed.data, reviewerUserId);
      } else if (change.destination_id) {
        await updateDestination(connection, change.destination_id, parsed.data, reviewerUserId);
      }
    }

    await connection.execute(
      `UPDATE destination_change_requests
       SET status = ?, destination_id = ?, reviewed_by_user_id = ?, review_note = ?, reviewed_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [decision === "approve" ? "approved" : "rejected", approvedDestinationId, reviewerUserId, reviewNote, requestId],
    );
    await writeAuditLog(connection, {
      actorUserId: reviewerUserId,
      action: `destination_change.${decision === "approve" ? "approved" : "rejected"}`,
      entityType: "destination_change_request",
      entityId: requestId,
      metadata: { destinationId: approvedDestinationId, reviewNote },
    });
    return { requestId, destinationId: approvedDestinationId, status: decision === "approve" ? "approved" : "rejected" };
  });
  if (decision === "approve") invalidateCachedReads();
  return result;
}

export async function assignDestinationManager(
  managerUserId: string,
  destinationId: string,
  assignedByUserId: string,
) {
  await withTransaction(async (connection) => {
    const [users] = await connection.execute<RowDataPacket[]>(
      "SELECT id FROM users WHERE id = ? AND role = 'destination_manager' AND status = 'active' LIMIT 1",
      [managerUserId],
    );
    const [destinations] = await connection.execute<RowDataPacket[]>(
      "SELECT id FROM destinations WHERE id = ? LIMIT 1",
      [destinationId],
    );
    if (!users.length) throw new ManagementError("Akun pengelola aktif tidak ditemukan.", 404);
    if (!destinations.length) throw new ManagementError("Destinasi tidak ditemukan.", 404);

    await connection.execute(
      `INSERT INTO destination_manager_assignments (user_id, destination_id, assigned_by_user_id)
       VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE assigned_by_user_id = VALUES(assigned_by_user_id)`,
      [managerUserId, destinationId, assignedByUserId],
    );
    await writeAuditLog(connection, {
      actorUserId: assignedByUserId,
      action: "destination_manager.assigned",
      entityType: "destination",
      entityId: destinationId,
      metadata: { managerUserId },
    });
  });
}

export async function listStaffDestinations() {
  const [rows] = await getDatabasePool().query(
    `SELECT id, slug, name, kind, summary, address, ticket_price_idr AS ticketPriceIdr,
            status, verification, updated_at AS updatedAt
     FROM destinations ORDER BY updated_at DESC LIMIT 200`,
  );
  return rows;
}

export async function listCategories() {
  return getCachedRead("destination_categories", async () => {
    const [rows] = await getDatabasePool().query(
      "SELECT id, slug, name, created_at AS createdAt FROM destination_categories ORDER BY name ASC",
    );
    return rows;
  });
}

export async function createCategory(value: unknown, actorUserId: string) {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new ManagementError("Data kategori tidak valid.", 400);
  }
  const input = value as Record<string, unknown>;
  const name = typeof input.name === "string" ? input.name.trim() : "";
  const slug = typeof input.slug === "string" ? input.slug.trim() : "";
  if (!name || name.length > 120 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 120) {
    throw new ManagementError("name atau slug kategori tidak valid.", 400);
  }

  const id = randomUUID();
  await withTransaction(async (connection) => {
    await connection.execute(
      "INSERT INTO destination_categories (id, slug, name) VALUES (?, ?, ?)",
      [id, slug, name],
    );
    await writeAuditLog(connection, {
      actorUserId,
      action: "destination_category.created",
      entityType: "destination_category",
      entityId: id,
      metadata: { slug, name },
    });
  });
  invalidateCachedReads();
  return { id, slug, name };
}
