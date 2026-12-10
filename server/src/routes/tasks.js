import { Router } from "express";
import { randomUUID } from "node:crypto";
import { all, run } from "../db.js";
import { taskCreate, taskPatch } from "../validate.js";

const router = Router();

export const toTask = (r) => ({ id: r.id, title: r.title, subject: r.subject, due: r.due, done: !!r.done });

const findTask = async (id) => (await all("SELECT * FROM tasks WHERE id = ?", [id]))[0];

router.get("/", async (_req, res) => {
  const rows = await all("SELECT * FROM tasks ORDER BY created_at, id");
  res.json(rows.map(toTask));
});

router.post("/", async (req, res) => {
  const d = taskCreate.parse(req.body ?? {});
  const id = d.id ?? randomUUID();
  await run(
    "INSERT INTO tasks (id, title, subject, due, done, created_at) VALUES (?,?,?,?,?,?)",
    [id, d.title, d.subject ?? "General", d.due ?? "", d.done ? 1 : 0, new Date()]
  );
  res.status(201).json(toTask(await findTask(id)));
});

router.patch("/:id", async (req, res) => {
  const d = taskPatch.parse(req.body ?? {});
  const entries = Object.entries(d);
  if (!entries.length) return res.status(400).json({ error: "Nothing to update" });
  const sets = entries.map(([k]) => `${k} = ?`);
  const vals = [...entries.map(([, v]) => (typeof v === "boolean" ? (v ? 1 : 0) : v)), req.params.id];
  await run(`UPDATE tasks SET ${sets.join(", ")} WHERE id = ?`, vals);

  const row = await findTask(req.params.id);
  if (!row) return res.status(404).json({ error: "Task not found" });
  res.json(toTask(row));
});

router.delete("/:id", async (req, res) => {
  const result = await run("DELETE FROM tasks WHERE id = ?", [req.params.id]);
  if (!result.affectedRows) return res.status(404).json({ error: "Task not found" });
  res.status(204).end();
});

export default router;
