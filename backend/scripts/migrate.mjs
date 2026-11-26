import nextEnv from "@next/env";
import { readdir, readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import mysql from "mysql2/promise";

nextEnv.loadEnvConfig(process.cwd());

const scriptDirectory = dirname(fileURLToPath(import.meta.url));
const migrationsDirectory = join(scriptDirectory, "..", "migrations");
const databaseName = process.env.DB_NAME;
const host = process.env.DB_HOST;
const user = process.env.DB_USER;

if (!databaseName || !host || !user) {
  throw new Error("DB_HOST, DB_USER, and DB_NAME must be configured in backend/.env.local");
}

if (!/^[A-Za-z0-9_]+$/.test(databaseName)) {
  throw new Error("DB_NAME may contain only letters, numbers, and underscores");
}

const config = {
  host,
  port: Number(process.env.DB_PORT || 3306),
  user,
  password: process.env.DB_PASSWORD || "",
  connectTimeout: 2_000,
  charset: "utf8mb4",
};

const adminConnection = await mysql.createConnection(config);

try {
  await adminConnection.query(
    `CREATE DATABASE IF NOT EXISTS \`${databaseName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci`,
  );
} finally {
  await adminConnection.end();
}

const pool = mysql.createPool({ ...config, database: databaseName, connectionLimit: 2 });

try {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      name varchar(190) PRIMARY KEY,
      applied_at timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci
  `);

  const migrations = (await readdir(migrationsDirectory))
    .filter((name) => /^\d+_[a-z0-9_]+\.sql$/.test(name))
    .sort();

  for (const name of migrations) {
    const connection = await pool.getConnection();

    try {
      const [[lockRow]] = await connection.query(
        "SELECT GET_LOCK('yogyakarta_tourism_migrations', 10) AS acquired",
      );

      if (lockRow.acquired !== 1) {
        throw new Error("Could not acquire the database migration lock");
      }

      const [appliedRows] = await connection.execute(
        "SELECT name FROM schema_migrations WHERE name = ?",
        [name],
      );

      if (appliedRows.length) {
        console.log(`Skipped ${name} (already applied)`);
        continue;
      }

      const sql = await readFile(join(migrationsDirectory, name), "utf8");
      const statements = sql
        .split(/;\s*(?:\r?\n|$)/)
        .map((statement) => statement.trim())
        .filter(Boolean);

      for (const statement of statements) {
        await connection.query(statement);
      }

      await connection.execute("INSERT INTO schema_migrations (name) VALUES (?)", [name]);
      console.log(`Applied ${name}`);
    } finally {
      try {
        await connection.query("SELECT RELEASE_LOCK('yogyakarta_tourism_migrations')");
      } finally {
        connection.release();
      }
    }
  }
} finally {
  await pool.end();
}
