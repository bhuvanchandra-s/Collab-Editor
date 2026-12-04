import { useState } from "react";
import DefaultIcon from "./DefaultIcon";
import { USER } from "../data";

export default function TopBar({ pages, tabs, view, activeId, onHome, onOpenPage, onCloseTab }) {
  const [q, setQ] = useState("");
  const results = q.trim()
    ? pages.filter((p) => (p.title || "Untitled").toLowerCase().includes(q.toLowerCase())).slice(0, 6)
    : [];

  return (
    <header className="topbar">
      <div className="tabs">
        <button className={"tab" + (view !== "note" ? " active" : "")} onClick={onHome}>
          Workspace
        </button>
        {tabs.map((p) => (
          <div key={p.id} className={"tab" + (view === "note" && activeId === p.id ? " active" : "")}>
            <button className="tab-main" onClick={() => onOpenPage(p.id)}>
              {p.icon ? <span>{p.icon}</span> : <DefaultIcon size={12} />}
              <span className="tab-title">{p.title || "Untitled"}</span>
            </button>
            <button className="tab-close" onClick={() => onCloseTab(p.id)} aria-label="Close tab">×</button>
          </div>
        ))}
      </div>

      <div className="top-right">
        <div className="top-search">
          <input
            placeholder="Search your workspace…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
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
