import nextEnv from "@next/env";
import { randomUUID, scryptSync, randomBytes } from "node:crypto";
import mysql from "mysql2/promise";

nextEnv.loadEnvConfig(process.cwd());
const { DB_HOST: host, DB_USER: user, DB_NAME: database } = process.env;
const email = process.env.ADMIN_BOOTSTRAP_EMAIL?.trim().toLowerCase();
const password = process.env.ADMIN_BOOTSTRAP_PASSWORD;
const fullName = process.env.ADMIN_BOOTSTRAP_NAME?.trim() || "Administrator Sistem";
if (!host || !user || !database || !email || !password) throw new Error("Isi DB_* dan ADMIN_BOOTSTRAP_EMAIL/PASSWORD di backend/.env.local terlebih dahulu.");
if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 12 || Buffer.byteLength(password) > 128) throw new Error("Email tidak valid atau password harus 12–128 byte.");

const salt = randomBytes(16);
const hash = scryptSync(password, salt, 64, { N: 16_384, r: 8, p: 1 });
const connection = await mysql.createConnection({ host, port: Number(process.env.DB_PORT || 3306), user, password: process.env.DB_PASSWORD || "", database, charset: "utf8mb4", connectTimeout: 2_000 });
try {
  const [[admins]] = await connection.query("SELECT COUNT(*) AS total FROM users WHERE role = 'system_admin'");
  if (Number(admins.total) > 0) throw new Error("Admin sudah ada. Gunakan /api/v1/admin/users untuk menambah akun lain.");
  const id = randomUUID();
  await connection.beginTransaction();
  await connection.execute("INSERT INTO users (id, full_name, email, password_salt, password_hash, role) VALUES (?, ?, ?, ?, ?, 'system_admin')", [id, fullName, email, salt, hash]);
  await connection.execute("INSERT INTO audit_logs (actor_user_id, action, entity_type, entity_id, metadata) VALUES (?, 'admin.bootstrap_created', 'user', ?, JSON_OBJECT('role', 'system_admin'))", [id, id]);
  await connection.commit();
  console.log(`Administrator dibuat untuk ${email}. Hapus nilai ADMIN_BOOTSTRAP_* dari backend/.env.local.`);
} catch (error) {
  await connection.rollback();
  throw error;
} finally { await connection.end(); }
