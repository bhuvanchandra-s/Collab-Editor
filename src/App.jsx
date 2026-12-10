import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate, useNavigationType } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import TopBar from "./components/TopBar";
import Home from "./pages/Home";
import Space from "./pages/Space";
import NoteView from "./pages/NoteView";
import { load, save, loadTabs, saveTabs, newPage, localKey } from "./data";
import { uid } from "./components/editor/blocks";

const SPACES = ["pages", "tasks", "calendar", "progress", "templates"];
const EDIT_GAP_MS = 60_000; // an edit session counts as activity at most once a minute per page

export default function App() {
  const [state, setState] = useState(load);
  const [tabs, setTabs] = useState(loadTabs);
  const [saveStatus, setSaveStatus] = useState("saved"); // saved | saving | error
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const lastEdit = useRef({});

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

  // ---- debounced save (no more write on every keystroke) ----
  useEffect(() => {
    setSaveStatus("saving");
    const t = setTimeout(() => setSaveStatus(save(state) ? "saved" : "error"), 500);
    return () => clearTimeout(t);
  }, [state]);

  useEffect(() => saveTabs(tabs), [tabs]);

  // save right away if the tab is closed mid-debounce
  const stateRef = useRef(state);
  stateRef.current = state;
  useEffect(() => {
    const flush = () => save(stateRef.current);
    window.addEventListener("beforeunload", flush);
    return () => window.removeEventListener("beforeunload", flush);
  }, []);

  // close the mobile sidebar after navigating
  useEffect(() => setSidebarOpen(false), [pathname]);

  // activity = meaningful events only (not keystrokes)
  const bump = (s) => {
    const k = localKey();
    return { ...s, activity: { ...s.activity, [k]: (s.activity[k] || 0) + 1 } };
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
    setState((s) => bump({ ...s, pages: [...s.pages, p] }));
    openPage(p.id);
  };

  const updatePage = (id, patch) => {
    const now = Date.now();
    const countIt = "blocks" in patch && now - (lastEdit.current[id] || 0) > EDIT_GAP_MS;
    if (countIt) lastEdit.current[id] = now;
    setState((s) => {
      const next = {
        ...s,
        pages: s.pages.map((p) => (p.id === id ? { ...p, ...patch, updatedAt: now } : p)),
      };
      return countIt ? bump(next) : next;
    });
  };

  const deletePage = (id) => {
    const ids = [id];
    for (let i = 0; i < ids.length; i++) {
      state.pages.forEach((p) => {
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
  };

  const duplicatePage = (id) => {
    const src = state.pages.find((p) => p.id === id);
    if (!src) return;
    const copy = {
      ...JSON.parse(JSON.stringify(src)),
      id: uid(),
      title: (src.title || "Untitled") + " (copy)",
      blocks: src.blocks.map((b) => ({ ...JSON.parse(JSON.stringify(b)), id: uid() })),
      favorite: false,
      updatedAt: Date.now(),
    };
    setState((s) => bump({ ...s, pages: [...s.pages, copy] }));
    openPage(copy.id);
  };

  const toggleFavorite = (id) =>
    setState((s) => ({
      ...s,
      pages: s.pages.map((p) => (p.id === id ? { ...p, favorite: !p.favorite } : p)),
    }));

  // completing a task is activity; un-completing it is not
  const toggleTask = (id) =>
    setState((s) => {
      const t = s.tasks.find((x) => x.id === id);
      const next = { ...s, tasks: s.tasks.map((x) => (x.id === id ? { ...x, done: !x.done } : x)) };
      return t && !t.done ? bump(next) : next;
    });

  const addTask = (t) =>
    setState((s) => ({ ...s, tasks: [...s.tasks, { id: uid(), done: false, ...t }] }));

  const deleteTask = (id) =>
    setState((s) => ({ ...s, tasks: s.tasks.filter((t) => t.id !== id) }));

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
