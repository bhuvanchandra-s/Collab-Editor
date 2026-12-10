import "dotenv/config";
import { DEFAULT_URL, pool } from "./db.js";
import { applySchema } from "./schema.js";

try {
  await applySchema(process.env.DATABASE_URL || DEFAULT_URL);
  console.log("Database ready.");
} catch (err) {
  if (err.code === "ECONNREFUSED") {
    console.error("Cannot reach MySQL. Is the MySQL service running? (Windows: Services -> MySQL80 -> Start)");
  } else if (err.code === "ER_ACCESS_DENIED_ERROR") {
    console.error("MySQL rejected the user or password. Fix DATABASE_URL in server/.env.");
  } else {
    console.error(err);
  }
  process.exitCode = 1;
} finally {
  await pool.end();
}
