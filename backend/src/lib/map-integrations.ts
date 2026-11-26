import { createCipheriv, randomBytes } from "node:crypto";
import { withTransaction, getDatabasePool } from "@/lib/db";
import { writeAuditLog } from "@/lib/audit";
import { ManagementError } from "@/lib/management";

export type MapProvider = "google_maps" | "mapbox";

function encryptionKey() {
  const value = process.env.APP_ENCRYPTION_KEY;
  if (!value || !/^[a-fA-F0-9]{64}$/.test(value)) {
    throw new ManagementError("APP_ENCRYPTION_KEY harus berisi 32 byte dalam format hex.", 503);
  }
  return Buffer.from(value, "hex");
}

export async function listMapIntegrations() {
  const [rows] = await getDatabasePool().query(
    `SELECT provider, updated_at AS updatedAt
     FROM map_integrations ORDER BY provider ASC`,
  );
  return rows;
}

export async function setMapIntegration(
  provider: MapProvider,
  apiKey: string,
  actorUserId: string,
) {
  if (apiKey.length < 8 || Buffer.byteLength(apiKey, "utf8") > 512) {
    throw new ManagementError("Kunci integrasi harus berisi 8–512 byte.", 400);
  }

  const key = encryptionKey();
  const nonce = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, nonce);
  const encryptedValue = Buffer.concat([cipher.update(apiKey, "utf8"), cipher.final()]);
  const authTag = cipher.getAuthTag();

  await withTransaction(async (connection) => {
    await connection.execute(
      `INSERT INTO map_integrations (provider, encrypted_api_key, nonce, auth_tag, updated_by_user_id)
       VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE encrypted_api_key = VALUES(encrypted_api_key),
         nonce = VALUES(nonce), auth_tag = VALUES(auth_tag), updated_by_user_id = VALUES(updated_by_user_id)`,
      [provider, encryptedValue, nonce, authTag, actorUserId],
    );
    await writeAuditLog(connection, {
      actorUserId,
      action: "map_integration.key_updated",
      entityType: "map_integration",
      metadata: { provider },
    });
  });
}
