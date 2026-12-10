import mysql from "mysql2/promise";
import { readFileSync } from "node:fs";
import { configFromUrl } from "./db.js";

const sql = readFileSync(new URL("./schema.sql", import.meta.url), "utf8");

// Creates the database if it is missing, then creates the tables.
export async function applySchema(url) {
  const cfg = configFromUrl(url);
  const dbName = cfg.database;
  if (!dbName || !/^\w+$/.test(dbName)) throw new Error("DATABASE_URL needs a simple database name, e.g. .../collab");

  const conn = await mysql.createConnection({ ...cfg, database: undefined });
  try {
    await conn.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4`);
    await conn.query(`USE \`${dbName}\``);
    for (const stmt of sql.split(";").map((s) => s.trim()).filter(Boolean)) {
      await conn.query(stmt);
    }
  } finally {
    await conn.end();
  }
}
