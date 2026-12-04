import { useEffect, useState } from "react";
import Sidebar from "./components/Sidebar";
import TopBar from "./components/TopBar";
import Home from "./pages/Home";
import Space from "./pages/Space";
import NoteView from "./pages/NoteView";
import { load, save, newPage, localKey } from "./data";
import { uid } from "./components/editor/blocks";

export default function App() {
  const [state, setState] = useState(load);
  const [view, setView] = useState("home");
  const [activeId, setActiveId] = useState(null);
  const [tabs, setTabs] = useState([]);

  useEffect(() => save(state), [state]);

  const bump = (s) => {
    const k = localKey();
    return { ...s, activity: { ...s.activity, [k]: (s.activity[k] || 0) + 1 } };
  };

  const openPage = (id) => {
    setTabs((t) => (t.includes(id) ? t : [...t, id]));
    setActiveId(id);
    setView("note");
  };

  const nav = (name) => {
    setView(name);
    setActiveId(null);
  };

  const closeTab = (id) => {
    const next = tabs.filter((x) => x !== id);
    setTabs(next);
    if (id === activeId) {
      if (next.length) setActiveId(next[next.length - 1]);
      else {
        setActiveId(null);
        setView("home");
      }
    }
  };

  const createPage = (template, parentId = null) => {
    const p = newPage(template, parentId);
    setState((s) => bump({ ...s, pages: [...s.pages, p] }));
    openPage(p.id);
  };

  const updatePage = (id, patch) =>
    setState((s) =>
      bump({
        ...s,
        pages: s.pages.map((p) => (p.id === id ? { ...p, ...patch, updatedAt: Date.now() } : p)),
      })
    );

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
      if (nextTabs.length) setActiveId(nextTabs[nextTabs.length - 1]);
      else {
        setActiveId(null);
        setView("home");
      }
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
    setState((s) => ({ ...s, pages: [...s.pages, copy] }));
    openPage(copy.id);
  };

  const toggleFavorite = (id) =>
    setState((s) => ({
      ...s,
      pages: s.pages.map((p) => (p.id === id ? { ...p, favorite: !p.favorite } : p)),
    }));

  const toggleTask = (id) =>
    setState((s) =>
      bump({ ...s, tasks: s.tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)) })
    );

  const addTask = (t) =>
    setState((s) => ({ ...s, tasks: [...s.tasks, { id: uid(), done: false, ...t }] }));

  const deleteTask = (id) =>
    setState((s) => ({ ...s, tasks: s.tasks.filter((t) => t.id !== id) }));

  const page = state.pages.find((p) => p.id === activeId);
  const tabPages = tabs.map((id) => state.pages.find((p) => p.id === id)).filter(Boolean);

  return (
    <div className="app">
      <Sidebar
        pages={state.pages}
        view={view}
        activeId={activeId}
        onNav={nav}
        onOpenPage={openPage}
        onNewPage={(tpl, parent) => createPage(tpl, parent)}
        onIconChange={(id, icon) => updatePage(id, { icon })}
      />
      <div className="main">
        <TopBar
          pages={state.pages}
          tabs={tabPages}
          view={view}
          activeId={activeId}
          onHome={() => nav("home")}
          onOpenPage={openPage}
          onCloseTab={closeTab}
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
          {["pages", "tasks", "calendar", "progress", "templates"].includes(view) && (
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
        </div>
      </div>
      <button className="fab" onClick={() => createPage()} aria-label="New page">+</button>
    </div>
  );
}
