import { Router } from "express";
import { randomUUID } from "node:crypto";
import { all, run } from "../db.js";
import { pageCreate, pagePatch } from "../validate.js";

const router = Router();

const COLS = {
  parentId: "parent_id", title: "title", icon: "icon", cover: "cover", font: "font",
  small: "small", full: "`full`", favorite: "favorite", props: "props", blocks: "blocks", comments: "comments",
};
const JSON_COLS = new Set(["props", "blocks", "comments"]);

const json = (v) => (typeof v === "string" ? JSON.parse(v) : v);

// DB row -> the exact page shape the React app already uses
export const toPage = (r) => ({
  id: r.id,
  parentId: r.parent_id,
  title: r.title,
  icon: r.icon,
  cover: r.cover,
  font: r.font,
  small: !!r.small,
  full: !!r.full,
  favorite: !!r.favorite,
  props: { status: "Not started", tag: "", due: "", ...json(r.props) },
  blocks: json(r.blocks),
  comments: json(r.comments),
  updatedAt: new Date(r.updated_at).getTime(),
});

const bad = (res, msg) => res.status(400).json({ error: msg });

const findPage = async (id) => (await all("SELECT * FROM pages WHERE id = ?", [id]))[0];

// true if `candidate` is the page itself or one of its descendants
async function isSelfOrDescendant(pageId, candidate) {
  const rows = await all(
    `WITH RECURSIVE sub AS (
       SELECT id FROM pages WHERE id = ?
       UNION
       SELECT p.id FROM pages p JOIN sub s ON p.parent_id = s.id
     ) SELECT 1 AS hit FROM sub WHERE id = ? LIMIT 1`,
    [pageId, candidate]
  );
  return rows.length > 0;
}

router.get("/", async (_req, res) => {
  const rows = await all("SELECT * FROM pages ORDER BY created_at, id");
  res.json(rows.map(toPage));
});

router.get("/:id", async (req, res) => {
  const row = await findPage(req.params.id);
  if (!row) return res.status(404).json({ error: "Page not found" });
  res.json(toPage(row));
});

router.post("/", async (req, res) => {
  const data = pageCreate.parse(req.body ?? {});
  const id = data.id ?? randomUUID();
  const now = new Date();
  await run(
    `INSERT INTO pages (id, parent_id, title, icon, cover, font, small, \`full\`, favorite, props, blocks, comments, created_at, updated_at)
     VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
    [
      id, data.parentId ?? null, data.title ?? "", data.icon ?? null, data.cover ?? null,
      data.font ?? "default", data.small ? 1 : 0, data.full ? 1 : 0, data.favorite ? 1 : 0,
      JSON.stringify(data.props ?? {}), JSON.stringify(data.blocks ?? []), JSON.stringify(data.comments ?? []),
      now, now,
    ]
  );
  res.status(201).json(toPage(await findPage(id)));
});

router.patch("/:id", async (req, res) => {
  const data = pagePatch.parse(req.body ?? {});
  const entries = Object.entries(data);
  if (!entries.length) return bad(res, "Nothing to update");

  if (data.parentId && (await isSelfOrDescendant(req.params.id, data.parentId))) {
    return bad(res, "A page cannot be moved inside itself");
  }

  const sets = [];
  const vals = [];
  for (const [key, value] of entries) {
    vals.push(JSON_COLS.has(key) ? JSON.stringify(value) : typeof value === "boolean" ? (value ? 1 : 0) : value);
    sets.push(`${COLS[key]} = ?`);
  }
  vals.push(new Date(), req.params.id);
  await run(`UPDATE pages SET ${sets.join(", ")}, updated_at = ? WHERE id = ?`, vals);

  const row = await findPage(req.params.id);
  if (!row) return res.status(404).json({ error: "Page not found" });
  res.json(toPage(row));
});

// sub-pages are removed by ON DELETE CASCADE
router.delete("/:id", async (req, res) => {
  const result = await run("DELETE FROM pages WHERE id = ?", [req.params.id]);
  if (!result.affectedRows) return res.status(404).json({ error: "Page not found" });
  res.status(204).end();
});

export default router;
