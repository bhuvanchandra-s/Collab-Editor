import mysql from "mysql2/promise";
import "dotenv/config";

export const DEFAULT_URL = "mysql://root:root@localhost:3306/collab";

// "mysql://user:pass@host:3306/dbname" -> mysql2 options. "Z" = store and read times as UTC.
export function configFromUrl(url) {
  const u = new URL(url);
  return {
    host: u.hostname,
    port: Number(u.port) || 3306,
    user: decodeURIComponent(u.username),
    password: decodeURIComponent(u.password),
    database: u.pathname.slice(1) || undefined,
    timezone: "Z",
  };
}

export const pool = mysql.createPool({
  ...configFromUrl(process.env.DATABASE_URL || DEFAULT_URL),
  waitForConnections: true,
  connectionLimit: 10,
});

// shorthand: `const rows = await all("SELECT ...", [params])`
export async function all(sql, params = []) {
  const [rows] = await pool.execute(sql, params);
  return rows;
}

export async function run(sql, params = []) {
  const [result] = await pool.execute(sql, params);
  return result;
}
