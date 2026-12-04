import { useState } from "react";
import DefaultIcon from "./DefaultIcon";
import IconPicker from "./IconPicker";
import { USER } from "../data";

const NAV = [
  { id: "home", label: "Home", d: "M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" },
  { id: "pages", label: "My Pages", d: "M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6" },
  { id: "tasks", label: "Tasks", d: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8 12l3 3 5-6" },
  { id: "calendar", label: "Calendar", d: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4" },
  { id: "progress", label: "Progress", d: "M3 12h4l3-8 4 16 3-8h4" },
  { id: "templates", label: "Templates", d: "M4 4h16v6H4zM4 14h7v6H4zM15 14h5v6h-5z" },
];

function Icon({ d }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
         strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  );
}

export default function Sidebar({ pages, view, activeId, onNav, onOpenPage, onNewPage, onIconChange }) {
  const [q, setQ] = useState("");
  const [pickerFor, setPickerFor] = useState(null);
  const [open, setOpen] = useState(() => new Set());

  const toggleOpen = (id) =>
    setOpen((s) => {
      const n = new Set(s);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });

  const kids = (id) => pages.filter((x) => x.parentId === id);
  const roots = pages.filter((p) => !p.parentId || !pages.some((x) => x.id === p.parentId));
  const favorites = pages.filter((p) => p.favorite);
  const searching = q.trim().length > 0;
  const found = pages.filter((p) => (p.title || "Untitled").toLowerCase().includes(q.toLowerCase()));

  const row = (p, depth, withTree) => {
    const ch = withTree ? kids(p.id) : [];
    const isOpen = open.has(p.id);
    const active = view === "note" && activeId === p.id;
    return (
      <div key={(withTree ? "t" : "f") + p.id}>
        <div className={"side-page" + (active ? " active" : "")} style={{ paddingLeft: 4 + depth * 14 }}>
          {withTree && (
            <button className="caret" style={{ visibility: ch.length ? "visible" : "hidden" }}
              onClick={() => toggleOpen(p.id)}>
              {isOpen ? "▾" : "▸"}
            </button>
          )}
          <button className="side-page-icon" title="Change icon"
            onClick={() => setPickerFor(pickerFor === p.id ? null : p.id)}>
            {p.icon ? p.icon : <DefaultIcon size={14} />}
          </button>
          <button className="side-page-title" onClick={() => onOpenPage(p.id)}>
            {p.title || "Untitled"}
          </button>
          {withTree && (
            <button className="side-add" title="Add sub-page" onClick={() => {
              onNewPage(null, p.id);
              setOpen((s) => new Set(s).add(p.id));
            }}>+</button>
          )}
          {pickerFor === p.id && (
            <IconPicker
              onPick={(icon) => { onIconChange(p.id, icon); setPickerFor(null); }}
              onRemove={() => { onIconChange(p.id, null); setPickerFor(null); }}
              onClose={() => setPickerFor(null)}
            />
          )}
        </div>
        {withTree && isOpen && ch.map((c) => row(c, depth + 1, true))}
      </div>
    );
  };

  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-logo">SP</div>
        <div>
          <div className="brand-name">Student Planner</div>
          <div className="brand-sub">Academic workspace</div>
        </div>
      </div>

      <div className="side-search">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" />
        </svg>
        <input placeholder="Search" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>

      <nav className="nav">
        {NAV.map((n) => (
          <button key={n.id} className={"nav-item" + (view === n.id ? " active" : "")} onClick={() => onNav(n.id)}>
            <Icon d={n.d} />
            <span>{n.label}</span>
          </button>
        ))}
      </nav>

      {!searching && favorites.length > 0 && (
        <>
          <div className="side-label">Favorites</div>
          <div className="side-pages">{favorites.map((p) => row(p, 0, false))}</div>
        </>
      )}

      <div className="side-label">Your pages</div>
      <div className="side-pages">
        {searching ? found.map((p) => row(p, 0, false)) : roots.map((p) => row(p, 0, true))}
        <button className="new-note" onClick={() => onNewPage()}>+ New note</button>
      </div>

      <div className="side-footer">
        <div className="user-row">
          <div className="avatar">{USER.initial}</div>
          <div>
            <div className="user-name">{USER.name}</div>
            <div className="user-role">{USER.role}</div>
          </div>
        </div>
      </div>
    </aside>
  );
}
