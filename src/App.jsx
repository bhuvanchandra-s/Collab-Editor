import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate, useNavigationType } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import TopBar from "./components/TopBar";
import Home from "./pages/Home";
import Space from "./pages/Space";
import NoteView from "./pages/NoteView";
import { load, loadTabs, saveTabs, newPage, localKey, wasImported, markImported } from "./data";
import { uid } from "./components/editor/blocks";
import { api, ApiError, toImportPayload, toServerPage, toServerPatch, toServerTask } from "./api";
import { createSync } from "./sync";

const SPACES = ["pages", "tasks", "calendar", "progress", "templates"];
const EDIT_GAP_MS = 60_000; // an edit session counts as activity at most once a minute per page

/* ---------- load the workspace from the server ---------- */

async function fetchWorkspace() {
  let data = await api.get("/state");
  const empty = !data.pages.length && !data.tasks.length && !Object.keys(data.activity).length;

  if (!empty) {
    markImported();
  } else if (!wasImported()) {
    // First run with an empty database: move the old browser data (or the sample workspace) into MySQL once.
    try {
      await api.post("/import", toImportPayload(load()));
    } catch (e) {
      if (!(e instanceof ApiError && e.status === 409)) throw e; // 409 = someone already filled it
    }
    markImported();
    data = await api.get("/state");
  }
  return data;
}

export default function App() {
  const [boot, setBoot] = useState({ phase: "loading" });
  const started = useRef(false);

  const start = async () => {
    setBoot({ phase: "loading" });
    try {
      setBoot({ phase: "ready", data: await fetchWorkspace() });
    } catch (error) {
      console.error(error);
      setBoot({ phase: "error", error });
    }
  };

  useEffect(() => {
    if (started.current) return; // React StrictMode runs effects twice in development
    started.current = true;
    start();
  }, []);

  if (boot.phase === "ready") return <Workspace initial={boot.data} />;

  if (boot.phase === "error") {
    const down = boot.error instanceof ApiError && boot.error.status === 0;
    return (
      <div className="boot">
        <div className="boot-box">
          <h2>{down ? "Can't reach the server" : "Couldn't load your workspace"}</h2>
          {down ? (
            <p>
              Start the API with <code>npm run dev</code> inside the <code>server</code> folder, and make sure
              MySQL is running. Then try again.
            </p>
          ) : (
            <p>{boot.error.message}</p>
          )}
          <button className="btn" onClick={start}>Try again</button>
        </div>
      </div>
    );
  }

  return (
    <div className="boot">
      <div className="boot-box">Loading your workspace…</div>
    </div>
  );
}

/* ---------- the workspace itself ---------- */

function Workspace({ initial }) {
  const [state, setState] = useState(initial);
  const [tabs, setTabs] = useState(loadTabs);
  const [saveStatus, setSaveStatus] = useState("saved"); // saved | saving | offline | rejected
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const lastEdit = useRef({});

  const stateRef = useRef(state);
  stateRef.current = state;

  const syncRef = useRef(null);
  if (!syncRef.current) syncRef.current = createSync(setSaveStatus);
  const sync = syncRef.current;

  const navigate = useNavigate();
  const navType = useNavigationType();
  const { pathname } = useLocation();

  // back / forward availability (React Router stores the history index in history.state)
  const histIdx = window.history.state?.idx ?? 0;
  const maxIdx = useRef(0);
  maxIdx.current = navType === "PUSH" ? histIdx : Math.max(maxIdx.current, histIdx);

  // ---- route -> view ----
  const seg = pathname.split("/").filter(Boolean);
  const activeId = seg[0] === "page" ? seg[1] : null;
  const view = seg.length === 0 ? "home" : seg[0] === "page" ? "note" : seg[0];

  useEffect(() => saveTabs(tabs), [tabs]);

  // don't lose edits when the tab is hidden or closed
  useEffect(() => {
    const beforeUnload = (e) => {
      if (sync.hasUnsaved()) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    const onHide = () => document.visibilityState === "hidden" && sync.flushAll();
    const onPageHide = () => sync.flushNow();
    window.addEventListener("beforeunload", beforeUnload);
    window.addEventListener("pagehide", onPageHide);
    document.addEventListener("visibilitychange", onHide);
    return () => {
      window.removeEventListener("beforeunload", beforeUnload);
      window.removeEventListener("pagehide", onPageHide);
      document.removeEventListener("visibilitychange", onHide);
    };
  }, [sync]);

  // close the mobile sidebar after navigating
  useEffect(() => setSidebarOpen(false), [pathname]);

  // activity = meaningful events only (not keystrokes)
  const bumpActivity = () => {
    const k = localKey();
    setState((s) => ({ ...s, activity: { ...s.activity, [k]: (s.activity[k] || 0) + 1 } }));
    sync.bump(k);
  };

  const openPage = (id) => {
    setTabs((t) => (t.includes(id) ? t : [...t, id]));
    navigate("/page/" + id);
  };

  const nav = (name) => navigate(name === "home" ? "/" : "/" + name);

  const closeTab = (id) => {
    const next = tabs.filter((x) => x !== id);
    setTabs(next);
    if (id === activeId) {
      if (next.length) navigate("/page/" + next[next.length - 1]);
      else navigate("/");
    }
  };

  const createPage = (template, parentId = null) => {
    const p = newPage(template, parentId);
    setState((s) => ({ ...s, pages: [...s.pages, p] }));
    sync.createPage(toServerPage(p));
    bumpActivity();
    openPage(p.id);
  };

  const updatePage = (id, patch) => {
    const now = Date.now();
    if ("blocks" in patch && now - (lastEdit.current[id] || 0) > EDIT_GAP_MS) {
      lastEdit.current[id] = now;
      bumpActivity();
    }
    setState((s) => ({
      ...s,
      pages: s.pages.map((p) => (p.id === id ? { ...p, ...patch, updatedAt: now } : p)),
    }));
    sync.patchPage(id, toServerPatch(patch));
  };

  const deletePage = (id) => {
    const pages = stateRef.current.pages;
    const ids = [id];
    for (let i = 0; i < ids.length; i++) {
      pages.forEach((p) => {
        if (p.parentId === ids[i] && !ids.includes(p.id)) ids.push(p.id);
      });
    }
    const nextTabs = tabs.filter((t) => !ids.includes(t));
    setTabs(nextTabs);
    if (ids.includes(activeId)) {
      if (nextTabs.length) navigate("/page/" + nextTabs[nextTabs.length - 1]);
      else navigate("/");
    }
    setState((s) => ({ ...s, pages: s.pages.filter((p) => !ids.includes(p.id)) }));
    sync.cancel(ids);
    sync.removePage(id); // sub-pages are deleted by the database (cascade)
  };

  const duplicatePage = (id) => {
    const src = stateRef.current.pages.find((p) => p.id === id);
    if (!src) return;
    const copy = {
      ...JSON.parse(JSON.stringify(src)),
      id: uid(),
      title: (src.title || "Untitled") + " (copy)",
      blocks: src.blocks.map((b) => ({ ...JSON.parse(JSON.stringify(b)), id: uid() })),
      favorite: false,
      updatedAt: Date.now(),
    };
    setState((s) => ({ ...s, pages: [...s.pages, copy] }));
    sync.createPage(toServerPage(copy));
    bumpActivity();
    openPage(copy.id);
  };

  const toggleFavorite = (id) => {
    const cur = stateRef.current.pages.find((p) => p.id === id);
    if (!cur) return;
    const favorite = !cur.favorite;
    setState((s) => ({ ...s, pages: s.pages.map((p) => (p.id === id ? { ...p, favorite } : p)) }));
    sync.patchPage(id, { favorite });
  };

  // completing a task is activity; un-completing it is not
  const toggleTask = (id) => {
    const t = stateRef.current.tasks.find((x) => x.id === id);
    if (!t) return;
    const done = !t.done;
    setState((s) => ({ ...s, tasks: s.tasks.map((x) => (x.id === id ? { ...x, done } : x)) }));
    sync.patchTask(id, { done });
    if (done) bumpActivity();
  };

  const addTask = (t) => {
    const task = { id: uid(), done: false, ...t };
    setState((s) => ({ ...s, tasks: [...s.tasks, task] }));
    sync.createTask(toServerTask(task));
  };

  const deleteTask = (id) => {
    setState((s) => ({ ...s, tasks: s.tasks.filter((t) => t.id !== id) }));
    sync.removeTask(id);
  };

  const page = state.pages.find((p) => p.id === activeId);
  const tabPages = useMemo(
    () => tabs.map((id) => state.pages.find((p) => p.id === id)).filter(Boolean),
    [tabs, state.pages]
  );

  // opening a /page/:id link directly adds it as a tab
  useEffect(() => {
    if (page && !tabs.includes(page.id)) setTabs((t) => [...t, page.id]);
  }, [page, tabs]);

  return (
    <div className={"app" + (sidebarOpen ? " side-open" : "")}>
      <Sidebar
        pages={state.pages}
        view={view}
        activeId={activeId}
        onNav={nav}
        onOpenPage={openPage}
        onNewPage={(tpl, parent) => createPage(tpl, parent)}
        onIconChange={(id, icon) => updatePage(id, { icon })}
      />
      {sidebarOpen && <div className="scrim" onClick={() => setSidebarOpen(false)} />}
      <div className="main">
        <TopBar
          pages={state.pages}
          tabs={tabPages}
          view={view}
          activeId={activeId}
          saveStatus={saveStatus}
          canBack={histIdx > 0}
          canForward={histIdx < maxIdx.current}
          onBack={() => navigate(-1)}
          onForward={() => navigate(1)}
          onNewPage={() => createPage()}
          onHome={() => nav("home")}
          onOpenPage={openPage}
          onCloseTab={closeTab}
          onMenu={() => setSidebarOpen((v) => !v)}
        />
        <div className="content">
          {view === "home" && (
            <Home
              pages={state.pages}
              tasks={state.tasks}
              activity={state.activity}
              onOpenPage={openPage}
              onNav={nav}
              onToggleTask={toggleTask}
            />
          )}
          {view === "note" && page && (
            <NoteView
              key={page.id}
              page={page}
              pages={state.pages}
              onUpdate={updatePage}
              onDelete={deletePage}
              onDuplicate={duplicatePage}
              onToggleFavorite={toggleFavorite}
              onOpenPage={openPage}
              onNewSubpage={(parentId) => createPage(null, parentId)}
            />
          )}
          {view === "note" && !page && (
            <div className="space">
              <h1 className="space-title">Page not found</h1>
              <p className="muted">This page was deleted or the link is wrong.</p>
              <button className="btn" onClick={() => nav("home")}>Go home</button>
            </div>
          )}
          {SPACES.includes(view) && (
            <Space
              view={view}
              pages={state.pages}
              tasks={state.tasks}
              activity={state.activity}
              onOpenPage={openPage}
              onNewPage={createPage}
              onToggleTask={toggleTask}
              onAddTask={addTask}
              onDeleteTask={deleteTask}
            />
          )}
          {view !== "note" && view !== "home" && !SPACES.includes(view) && (
            <div className="space">
              <h1 className="space-title">Not found</h1>
              <button className="btn" onClick={() => nav("home")}>Go home</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
