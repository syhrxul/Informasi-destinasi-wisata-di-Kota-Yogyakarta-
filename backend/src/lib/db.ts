import { createPool, type Pool, type PoolConnection } from "mysql2/promise";

declare global {
  var tourismDatabasePool: Pool | undefined;
}

export function getDatabasePool(): Pool {
  const host = process.env.DB_HOST;
  const user = process.env.DB_USER;
  const database = process.env.DB_NAME;

  if (!host || !user || !database) {
    throw new Error("DB_HOST, DB_USER, and DB_NAME must be configured");
  }

  globalThis.tourismDatabasePool ??= createPool({
    host,
    port: Number(process.env.DB_PORT || 3306),
    user,
    password: process.env.DB_PASSWORD || "",
    database,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    connectTimeout: 2_000,
    charset: "utf8mb4",
  });

  return globalThis.tourismDatabasePool;
}

export async function withTransaction<T>(
  action: (connection: PoolConnection) => Promise<T>,
): Promise<T> {
  const connection = await getDatabasePool().getConnection();

  try {
    await connection.beginTransaction();
    const result = await action(connection);
    await connection.commit();
    return result;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}
