import { Router } from "express";
import { all, run } from "../db.js";
import { bumpBody } from "../validate.js";

const router = Router();

export async function readActivity() {
  const rows = await all("SELECT `day`, `count` FROM activity");
  return Object.fromEntries(rows.map((r) => [r.day, r.count]));
}

router.get("/", async (_req, res) => res.json(await readActivity()));

// body: { "day": "2026-12-09" } (the client's local day)
router.post("/bump", async (req, res) => {
  const { day } = bumpBody.parse(req.body ?? {});
  await run(
    "INSERT INTO activity (`day`, `count`) VALUES (?, 1) ON DUPLICATE KEY UPDATE `count` = `count` + 1",
    [day]
  );
  const [row] = await all("SELECT `count` FROM activity WHERE `day` = ?", [day]);
  res.json({ day, count: row.count });
});

export default router;
