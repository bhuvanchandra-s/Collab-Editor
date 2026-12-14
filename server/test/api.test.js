import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import "dotenv/config";

// Tests use their OWN database ("<your db>_test") so they never wipe your real data.
// It is created automatically. Override with TEST_DATABASE_URL if you like.
const dev = new URL(process.env.DATABASE_URL || "mysql://root:root@localhost:3306/collab");
if (!process.env.TEST_DATABASE_URL) dev.pathname = dev.pathname + "_test";
const TEST_URL = process.env.TEST_DATABASE_URL || dev.toString();
process.env.DATABASE_URL = TEST_URL;

const { app } = await import("../src/app.js");
const { pool } = await import("../src/db.js");
const { applySchema } = await import("../src/schema.js");

let server, base;

before(async () => {
  await applySchema(TEST_URL);
  await pool.query("SET FOREIGN_KEY_CHECKS = 0");
  for (const t of ["pages", "tasks", "activity"]) await pool.query(`TRUNCATE TABLE ${t}`);
  await pool.query("SET FOREIGN_KEY_CHECKS = 1");
  await new Promise((r) => (server = app.listen(0, r)));
  base = `http://localhost:${server.address().port}/api`;
});
after(async () => {
  server.close();
  await pool.end();
});

const call = async (method, path, body) => {
  const res = await fetch(base + path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  return { status: res.status, body: text ? JSON.parse(text) : null };
};

test("health", async () => {
  const r = await call("GET", "/health");
  assert.equal(r.status, 200);
});

test("page create / read / update / delete", async () => {
  const c = await call("POST", "/pages", { title: "Notes", blocks: [{ id: "b1", type: "text", text: "hi" }] });
  assert.equal(c.status, 201);
  assert.equal(c.body.title, "Notes");
  assert.equal(c.body.props.status, "Not started");
  const id = c.body.id;

  const g = await call("GET", `/pages/${id}`);
  assert.equal(g.body.blocks[0].text, "hi");

  const u = await call("PATCH", `/pages/${id}`, { title: "Renamed", favorite: true, props: { status: "Done", tag: "DSA", due: "2026-12-10" } });
  assert.equal(u.body.title, "Renamed");
  assert.equal(u.body.favorite, true);
  assert.equal(u.body.props.tag, "DSA");
  assert.ok(u.body.updatedAt >= c.body.updatedAt);

  const d = await call("DELETE", `/pages/${id}`);
  assert.equal(d.status, 204);
  assert.equal((await call("GET", `/pages/${id}`)).status, 404);
});

test("client-supplied ids, sub-pages, cascade delete", async () => {
  await call("POST", "/pages", { id: "parent-1", title: "Parent" });
  const kid = await call("POST", "/pages", { id: "kid-1", parentId: "parent-1", title: "Kid" });
  assert.equal(kid.body.parentId, "parent-1");
  assert.equal((await call("POST", "/pages", { id: "parent-1" })).status, 409);
  assert.equal((await call("POST", "/pages", { parentId: "nope" })).status, 400);

  await call("DELETE", "/pages/parent-1");
  assert.equal((await call("GET", "/pages/kid-1")).status, 404);
});

test("a page cannot be moved inside itself or its child", async () => {
  await call("POST", "/pages", { id: "a" });
  await call("POST", "/pages", { id: "b", parentId: "a" });
  assert.equal((await call("PATCH", "/pages/a", { parentId: "a" })).status, 400);
  assert.equal((await call("PATCH", "/pages/a", { parentId: "b" })).status, 400);
  assert.equal((await call("PATCH", "/pages/b", { parentId: null })).status, 200);
});

test("validation rejects bad input", async () => {
  assert.equal((await call("POST", "/pages", { font: "comic" })).status, 400);
  assert.equal((await call("PATCH", "/pages/a", { hacker: 1 })).status, 400);
  assert.equal((await call("PATCH", "/pages/a", {})).status, 400);
  assert.equal((await call("POST", "/tasks", { title: "" })).status, 400);
  assert.equal((await call("POST", "/activity/bump", { day: "today" })).status, 400);
  const raw = await fetch(base + "/pages", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{oops" });
  assert.equal(raw.status, 400);
});

test("sql injection is just text", async () => {
  const evil = "x'); DROP TABLE pages; --";
  const r = await call("POST", "/pages", { title: evil });
  assert.equal(r.body.title, evil);
  assert.equal((await call("GET", "/pages")).status, 200);
});

test("tasks CRUD", async () => {
  const c = await call("POST", "/tasks", { title: "Solve 5 problems", subject: "DSA", due: "2026-12-09" });
  assert.equal(c.status, 201);
  const u = await call("PATCH", `/tasks/${c.body.id}`, { done: true });
  assert.equal(u.body.done, true);
  assert.equal((await call("DELETE", `/tasks/${c.body.id}`)).status, 204);
  assert.equal((await call("PATCH", "/tasks/missing", { done: true })).status, 404);
});

test("activity bump and combined state", async () => {
  await call("POST", "/activity/bump", { day: "2026-12-09" });
  const b = await call("POST", "/activity/bump", { day: "2026-12-09" });
  assert.equal(b.body.count, 2);
  const s = await call("GET", "/state");
  assert.equal(s.body.activity["2026-12-09"], 2);
  assert.ok(Array.isArray(s.body.pages) && Array.isArray(s.body.tasks));
});

test("import: only into an empty database, parents before children, all or nothing", async () => {
  await pool.query("SET FOREIGN_KEY_CHECKS = 0");
  for (const t of ["pages", "tasks", "activity"]) await pool.query(`TRUNCATE TABLE ${t}`);
  await pool.query("SET FOREIGN_KEY_CHECKS = 1");

  const payload = {
    pages: [
      { id: "child", parentId: "root", title: "Child" },          // listed before its parent
      { id: "root", title: "Root", blocks: [{ id: "x", type: "text", text: "hi" }] },
      { id: "orphan", parentId: "ghost", title: "Orphan" },       // missing parent -> top level
    ],
    tasks: [{ id: "t1", title: "Task", subject: "DSA", due: "2026-12-10", done: true }],
    activity: { "2026-12-09": 3 },
  };
  const ok = await call("POST", "/import", payload);
  assert.equal(ok.status, 201);
  const s = await call("GET", "/state");
  assert.equal(s.body.pages.length, 3);
  assert.equal(s.body.pages.find((p) => p.id === "child").parentId, "root");
  assert.equal(s.body.pages.find((p) => p.id === "orphan").parentId, null);
  assert.equal(s.body.tasks[0].done, true);
  assert.equal(s.body.activity["2026-12-09"], 3);

  assert.equal((await call("POST", "/import", payload)).status, 409);        // not empty any more
  assert.equal((await call("POST", "/import", { pages: [{ id: "z", bogus: 1 }], tasks: [], activity: {} })).status, 400);
});
