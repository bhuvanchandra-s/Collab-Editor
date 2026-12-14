import { api, ApiError } from "./api";

const PATCH_DELAY = 600; // wait this long after the last edit before saving a page

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/**
 * Sends changes to the server in order, one at a time.
 * - page edits are merged and debounced
 * - network errors / 5xx: keeps retrying (status "offline") so nothing is lost
 * - 4xx: the server rejected it; logged, status "rejected", and the queue moves on
 * onStatus gets: "saved" | "saving" | "offline" | "rejected"
 */
export function createSync(onStatus, { retryMs = 1000, patchDelay = PATCH_DELAY } = {}) {
  let chain = Promise.resolve();
  let active = 0;
  let problem = null;
  const timers = new Map();
  const pending = new Map();

  const emit = () => onStatus(problem ?? (active > 0 || pending.size > 0 ? "saving" : "saved"));

  function enqueue(fn, { ignoreNotFound = false } = {}) {
    active++;
    emit();
    chain = chain
      .then(async () => {
        let delay = retryMs;
        for (;;) {
          try {
            await fn();
            problem = null;
            return;
          } catch (e) {
            const status = e instanceof ApiError ? e.status : 0;
            if (status === 0 || status >= 500) {
              problem = "offline";
              emit();
              await sleep(delay);
              delay = Math.min(delay * 2, 10_000);
              continue;
            }
            if (status === 404 && ignoreNotFound) {
              problem = null;
              return;
            }
            console.error("Save rejected:", e.message, e.details ?? "");
            problem = "rejected";
            return;
          }
        }
      })
      .finally(() => {
        active--;
        emit();
      });
  }

  function flushPage(id) {
    clearTimeout(timers.get(id));
    timers.delete(id);
    const patch = pending.get(id);
    pending.delete(id);
    if (patch && Object.keys(patch).length) {
      enqueue(() => api.patch("/pages/" + encodeURIComponent(id), patch), { ignoreNotFound: true });
    } else emit();
  }

  return {
    patchPage(id, patch) {
      if (!Object.keys(patch).length) return;
      pending.set(id, { ...(pending.get(id) || {}), ...patch });
      clearTimeout(timers.get(id));
      timers.set(id, setTimeout(() => flushPage(id), patchDelay));
      emit();
    },
    createPage: (page) => enqueue(() => api.post("/pages", page)),
    removePage: (id) => enqueue(() => api.del("/pages/" + encodeURIComponent(id)), { ignoreNotFound: true }),
    createTask: (task) => enqueue(() => api.post("/tasks", task)),
    patchTask: (id, patch) =>
      enqueue(() => api.patch("/tasks/" + encodeURIComponent(id), patch), { ignoreNotFound: true }),
    removeTask: (id) => enqueue(() => api.del("/tasks/" + encodeURIComponent(id)), { ignoreNotFound: true }),
    bump: (day) => enqueue(() => api.post("/activity/bump", { day })),

    // the page was deleted: drop edits that have not been sent yet
    cancel(ids) {
      ids.forEach((id) => {
        clearTimeout(timers.get(id));
        timers.delete(id);
        pending.delete(id);
      });
      emit();
    },
    // send waiting edits now (tab hidden / about to close)
    flushAll() {
      [...pending.keys()].forEach(flushPage);
    },
    // last chance when the page is unloading: bypass the queue, keepalive lets it finish
    flushNow() {
      for (const [id, patch] of pending) {
        api.patch("/pages/" + encodeURIComponent(id), patch, { keepalive: true }).catch(() => {});
      }
      pending.clear();
      timers.forEach(clearTimeout);
      timers.clear();
    },
    hasUnsaved: () => active > 0 || pending.size > 0,
    idle: () => chain,
  };
}
