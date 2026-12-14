import { useEffect, useRef, useState } from "react";
import DefaultIcon from "./DefaultIcon";
import { USER } from "../data";

const STATUS_TEXT = {
  saved: "Saved",
  saving: "Saving…",
  offline: "Offline, retrying…",
  rejected: "Couldn't save (see console)",
};

const Svg = ({ d, size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
       strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
);

export default function TopBar({
  pages, tabs, view, activeId, saveStatus, canBack, canForward,
  onBack, onForward, onHome, onOpenPage, onCloseTab, onNewPage, onMenu,
}) {
  const [q, setQ] = useState("");
  const input = useRef(null);
  const activeTab = useRef(null);
  const results = q.trim()
    ? pages.filter((p) => (p.title || "Untitled").toLowerCase().includes(q.toLowerCase())).slice(0, 6)
    : [];

  // Ctrl+K / Cmd+K focuses search
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        input.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // keep the active tab in view, smoothly
  useEffect(() => {
    activeTab.current?.scrollIntoView?.({ behavior: "smooth", inline: "nearest", block: "nearest" });
  }, [activeId, view, tabs.length]);

  return (
    <header className="topbar">
      <button className="menu-btn" onClick={onMenu} aria-label="Toggle sidebar">☰</button>

      <div className="tb-nav">
        <button className="tb-icon" onClick={onBack} disabled={!canBack} aria-label="Back" title="Back">
          <Svg d="M15 6l-6 6 6 6" />
        </button>
        <button className="tb-icon" onClick={onForward} disabled={!canForward} aria-label="Forward" title="Forward">
          <Svg d="M9 6l6 6-6 6" />
        </button>
      </div>

      <div className="tb-left">
        <div className="tabs" role="tablist">
          <div
            className={"ntab home" + (view !== "note" ? " active" : "")}
            ref={view !== "note" ? activeTab : null}
          >
            <button className="ntab-label" role="tab" aria-selected={view !== "note"} onClick={onHome}>
              <Svg d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" size={14} />
              <span className="ntab-title">Workspace</span>
            </button>
          </div>

          {tabs.map((p) => {
            const active = view === "note" && activeId === p.id;
            return (
              <div
                key={p.id}
                className={"ntab" + (active ? " active" : "")}
                ref={active ? activeTab : null}
                onMouseDown={(e) => e.button === 1 && e.preventDefault()}
                onAuxClick={(e) => e.button === 1 && onCloseTab(p.id)}
                title={p.title || "Untitled"}
              >
                <button className="ntab-label" role="tab" aria-selected={active} onClick={() => onOpenPage(p.id)}>
                  {p.icon ? <span className="ntab-icon">{p.icon}</span> : <DefaultIcon size={12} />}
                  <span className="ntab-title">{p.title || "Untitled"}</span>
                </button>
                <button className="ntab-close" onClick={() => onCloseTab(p.id)} aria-label="Close tab">
                  <Svg d="M6 6l12 12M18 6L6 18" size={12} />
                </button>
              </div>
            );
          })}
        </div>
        <button className="tb-icon tb-plus" onClick={onNewPage} aria-label="New page" title="New page">
          <Svg d="M12 5v14M5 12h14" />
        </button>
      </div>

      <div className="top-right">
        <span className={"save-status " + saveStatus} role="status">{STATUS_TEXT[saveStatus]}</span>
        <div className="top-search">
          <input
            ref={input}
            placeholder="Search (Ctrl+K)"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => e.key === "Escape" && (setQ(""), e.target.blur())}
          />
          {results.length > 0 && (
            <div className="search-results">
              {results.map((p) => (
                <button key={p.id} className="search-item"
                        onClick={() => { onOpenPage(p.id); setQ(""); }}>
                  {p.icon ? <span>{p.icon}</span> : <DefaultIcon size={12} />}
                  <span>{p.title || "Untitled"}</span>
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="avatar avatar-top">{USER.initial}</div>
      </div>
    </header>
  );
}
