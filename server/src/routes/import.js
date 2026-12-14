import { Router } from "express";
import { pool } from "../db.js";
import { importBody } from "../validate.js";

const router = Router();

// Parents must be inserted before children (foreign key). Pages whose parent is missing become top-level.
function inInsertOrder(pages) {
  const ids = new Set(pages.map((p) => p.id));
  let rest = pages.map((p) => ({ ...p, parentId: p.parentId && ids.has(p.parentId) ? p.parentId : null }));
  const placed = new Set();
  const out = [];
  while (rest.length) {
    let ready = rest.filter((p) => !p.parentId || placed.has(p.parentId));
    if (!ready.length) ready = rest.map((p) => ({ ...p, parentId: null })); // a cycle: break it
    ready.forEach((p) => placed.add(p.id));
    out.push(...ready);
    rest = rest.filter((p) => !placed.has(p.id));
  }
  return out;
}

// Only works on an empty database, all-or-nothing.
router.post("/", async (req, res) => {
  const data = importBody.parse(req.body ?? {});
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [[{ n }]] = await conn.query(
      "SELECT (SELECT COUNT(*) FROM pages) + (SELECT COUNT(*) FROM tasks) + (SELECT COUNT(*) FROM activity) AS n"
    );
    if (Number(n) > 0) {
      await conn.rollback();
      return res.status(409).json({ error: "Database is not empty" });
    }
    const now = new Date();
    for (const p of inInsertOrder(data.pages)) {
      await conn.execute(
        `INSERT INTO pages (id, parent_id, title, icon, cover, font, small, \`full\`, favorite, props, blocks, comments, created_at, updated_at)
         VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
        [
          p.id, p.parentId ?? null, p.title ?? "", p.icon ?? null, p.cover ?? null, p.font ?? "default",
          p.small ? 1 : 0, p.full ? 1 : 0, p.favorite ? 1 : 0,
          JSON.stringify(p.props ?? {}), JSON.stringify(p.blocks ?? []), JSON.stringify(p.comments ?? []),
          now, now,
        ]
      );
    }
    for (const t of data.tasks) {
      await conn.execute(
        "INSERT INTO tasks (id, title, subject, due, done, created_at) VALUES (?,?,?,?,?,?)",
        [t.id, t.title, t.subject ?? "General", t.due ?? "", t.done ? 1 : 0, now]
      );
    }
    for (const [day, count] of Object.entries(data.activity)) {
      await conn.execute("INSERT INTO activity (`day`, `count`) VALUES (?, ?)", [day, count]);
    }
    await conn.commit();
    res.status(201).json({ pages: data.pages.length, tasks: data.tasks.length, days: Object.keys(data.activity).length });
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
});

export default router;
