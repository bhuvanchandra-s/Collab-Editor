// Thin fetch wrapper for the Express API (the Vite dev server proxies /api to port 4000).

export class ApiError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status; // 0 = could not reach the server
    this.details = details;
  }
}

async function request(method, path, body, opts = {}) {
  let res;
  try {
    res = await fetch("/api" + path, {
      method,
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
      keepalive: opts.keepalive,
    });
  } catch {
    throw new ApiError(0, "Cannot reach the server");
  }
  if (res.status === 204) return null;
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(res.status, data?.error || res.statusText, data?.issues);
  return data;
}

export const api = {
  get: (p) => request("GET", p),
  post: (p, b) => request("POST", p, b ?? {}),
  patch: (p, b, o) => request("PATCH", p, b, o),
  del: (p) => request("DELETE", p),
};

/* ---------- make client objects match what the server accepts ---------- */

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const hasId = (x) => x && typeof x.id === "string" && x.id.length > 0 && x.id.length <= 100;

const CLEAN = {
  parentId: (v) => v || null,
  title: (v) => String(v ?? "").slice(0, 500),
  icon: (v) => (v ? String(v).slice(0, 32) : null),
  cover: (v) => (v && String(v).length <= 2000 ? String(v) : null),
  font: (v) => (["default", "serif", "mono"].includes(v) ? v : "default"),
  small: (v) => !!v,
  full: (v) => !!v,
  favorite: (v) => !!v,
  props: (v) => ({
    status: String(v?.status ?? "Not started").slice(0, 50),
    tag: String(v?.tag ?? "").slice(0, 100),
    due: DAY.test(v?.due ?? "") ? v.due : "",
  }),
  blocks: (v) =>
    (Array.isArray(v) ? v : []).filter((b) => hasId(b) && typeof b.type === "string" && b.type.length <= 30),
  comments: (v) => (Array.isArray(v) ? v : []).filter(hasId),
};

// any subset of page fields -> a valid PATCH body
export function toServerPatch(patch) {
  const out = {};
  for (const k of Object.keys(CLEAN)) if (k in patch) out[k] = CLEAN[k](patch[k]);
  return out;
}

export const toServerPage = (p) => ({ id: p.id, ...toServerPatch(p) });

export const toServerTask = (t) => ({
  id: t.id,
  title: String(t.title || "Untitled task").slice(0, 300),
  subject: String(t.subject || "General").slice(0, 100),
  due: DAY.test(t.due ?? "") ? t.due : "",
  done: !!t.done,
});

// a whole workspace (from localStorage or the sample data) -> body for POST /api/import
export function toImportPayload(ws) {
  const activity = {};
  for (const [day, n] of Object.entries(ws.activity || {})) {
    if (DAY.test(day) && Number.isInteger(n) && n >= 0) activity[day] = n;
  }
  return {
    pages: (ws.pages || []).filter(hasId).map(toServerPage),
    tasks: (ws.tasks || []).filter(hasId).map(toServerTask),
    activity,
  };
}
