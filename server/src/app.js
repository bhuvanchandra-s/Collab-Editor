import express from "express";
import cors from "cors";
import { ZodError } from "zod";
import { all } from "./db.js";
import pages, { toPage } from "./routes/pages.js";
import tasks, { toTask } from "./routes/tasks.js";
import activity, { readActivity } from "./routes/activity.js";
import importer from "./routes/import.js";

export const app = express();

app.use(cors({ origin: (process.env.CORS_ORIGIN || "http://localhost:5173").split(",") }));
// image blocks are stored inline (base64), so allow bigger bodies than the 100kb default
app.use(express.json({ limit: "25mb" }));

app.get("/api/health", async (_req, res) => {
  await all("SELECT 1");
  res.json({ ok: true });
});

// everything the app needs on first load, in one request
app.get("/api/state", async (_req, res) => {
  const [p, t, a] = await Promise.all([
    all("SELECT * FROM pages ORDER BY created_at, id"),
    all("SELECT * FROM tasks ORDER BY created_at, id"),
    readActivity(),
  ]);
  res.json({ pages: p.map(toPage), tasks: t.map(toTask), activity: a });
});

app.use("/api/pages", pages);
app.use("/api/tasks", tasks);
app.use("/api/activity", activity);
app.use("/api/import", importer);

app.use("/api", (_req, res) => res.status(404).json({ error: "Not found" }));

// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  if (err instanceof ZodError) {
    return res.status(400).json({ error: "Invalid data", issues: err.issues.map((i) => ({ path: i.path.join("."), message: i.message })) });
  }
  if (err.type === "entity.parse.failed") return res.status(400).json({ error: "Invalid JSON" });
  if (err.type === "entity.too.large") return res.status(413).json({ error: "Request too large" });
  if (err.code === "ER_DUP_ENTRY") return res.status(409).json({ error: "Already exists" });
  if (err.code === "ER_NO_REFERENCED_ROW_2") return res.status(400).json({ error: "Parent page does not exist" });
  console.error(err);
  res.status(500).json({ error: "Server error" });
});
