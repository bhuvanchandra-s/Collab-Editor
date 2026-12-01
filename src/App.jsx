import { useEffect, useMemo, useState } from "react";
import {
  Search, Plus, Star, FileText, CheckSquare, Calendar as CalIcon, Home, SquarePen,
  ChevronLeft, ChevronRight, ArrowLeft, Trash2, PanelLeft, ArrowDownUp,
} from "lucide-react";
import { SUBJECTS, TEMPLATES, ACCENTS, TINTS, DOTS, ICONS, SEED_NOTES, SEED_TASKS, isoDate } from "./data";

const uid = () => Math.random().toString(36).slice(2, 9);
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const FOLDERS = [...SUBJECTS, "Unsorted"];
const fmt = (d) => new Date(d + "T00:00").toLocaleDateString("en", { month: "short", day: "numeric" });
const TABS = [["notes", "Notes", FileText], ["tasks", "Task board", CheckSquare], ["calendar", "Calendar", CalIcon]];
const COLS = [
  ["todo", "To-do", "#F5EEF6", "#8B6F8E"],
  ["doing", "In progress", "#FBF5DD", "#C9A227"],
  ["review", "In review", "#FBEEE3", "#C2765A"],
  ["done", "Complete", "#F0F4E8", "#7F9A5C"],
];

export default function App() {
  const [notes, setNotes] = useState(() => load("sp3.notes", SEED_NOTES));
  const [tasks, setTasks] = useState(() => load("sp3.tasks", SEED_TASKS));
  const [view, setView] = useState("notes");
  const [subject, setSubject] = useState("all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("recent");
  const [editId, setEditId] = useState(null);
  const [menu, setMenu] = useState(false);
  const [sideOpen, setSideOpen] = useState(() => window.innerWidth > 800);

  useEffect(() => { try { localStorage.setItem("sp3.notes", JSON.stringify(notes)); } catch {} }, [notes]);
  useEffect(() => { try { localStorage.setItem("sp3.tasks", JSON.stringify(tasks)); } catch {} }, [tasks]);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = notes.filter((n) => (subject === "all" || n.subject === subject) && (!q || n.title.toLowerCase().includes(q)));
    return list.sort((a, b) => (sort === "az" ? a.title.localeCompare(b.title) : b.updated - a.updated));
  }, [notes, subject, query, sort]);
  const upcoming = useMemo(() => tasks.filter((t) => t.status !== "done").sort((a, b) => a.due.localeCompare(b.due)).slice(0, 3), [tasks]);
  const scopedTasks = tasks.filter((t) => subject === "all" || t.subject === subject);
  const noteCols = subject === "all"
    ? FOLDERS.filter((s) => s !== "Unsorted" || notes.some((n) => n.subject === "Unsorted"))
    : [subject];

  const pick = (s) => { setSubject(s); setEditId(null); setMenu(false); };
  const openNote = (id) => { setView("notes"); setEditId(id); setMenu(false); };
  const patchNote = (id, p) => setNotes((ns) => ns.map((n) => (n.id === id ? { ...n, ...p, updated: Date.now() } : n)));
  const createNote = (tpl, subj) => {
    const n = {
      id: uid(), title: tpl.name === "Blank" ? "Untitled" : tpl.name, body: tpl.body,
      subject: subj || (subject === "all" ? "Unsorted" : subject), starred: false, updated: Date.now(),
    };
    setNotes((ns) => [n, ...ns]);
    openNote(n.id);
  };

  const editing = notes.find((n) => n.id === editId);
  const starred = notes.filter((n) => n.starred);
  const title = subject === "all" ? "Student Space" : subject;
  const crumbSubject = editing ? editing.subject : subject !== "all" ? subject : null;

  return (
    <div className={`app ${sideOpen ? "" : "side-closed"}`}>
      <aside className="side">
        <div className="s-top">
          <button className={`home ${subject === "all" && !editing ? "on" : ""}`} onClick={() => { pick("all"); setView("notes"); }}><Home size={16} /> Home</button>
          <span className="grow" />
          <button className="icon" aria-label="Search notes" onClick={() => { pick("all"); setView("notes"); setTimeout(() => document.getElementById("note-search")?.focus(), 0); }}><Search size={16} /></button>
          <button className="icon" aria-label="Collapse sidebar" onClick={() => setSideOpen(false)}><PanelLeft size={16} /></button>
        </div>

        <h4>Upcoming</h4>
        {upcoming.length === 0 && <p className="hint">Nothing due. Add tasks on the board.</p>}
        {upcoming.map((t) => (
          <button key={t.id} className="up" onClick={() => { setView("tasks"); setEditId(null); }}>
            <span className="sq-dot" /><span className="t">{t.title}</span><span className="d">{fmt(t.due)}</span>
          </button>
        ))}

        <h4>Subjects</h4>
        {FOLDERS.map((s, i) => (
          <button key={s} className={`row ${subject === s ? "on" : ""}`} onClick={() => pick(s)}>
            <span className="sq" style={{ background: ACCENTS[i % ACCENTS.length] }}>{ICONS[s]}</span> {s}
          </button>
        ))}

        {starred.length > 0 && <h4>Starred</h4>}
        {starred.map((n) => (
          <button key={n.id} className="row" onClick={() => openNote(n.id)}><Star size={14} fill="#C9A227" color="#C9A227" /> {n.title}</button>
        ))}

        <div className="side-bottom">
          <div className="new-wrap">
            <button className="pill" onClick={() => setMenu((m) => !m)}><Plus size={16} /> New note</button>
            {menu && (
              <div className="menu">
                <p>Start from a template</p>
                {TEMPLATES.map((t) => <button key={t.name} onClick={() => createNote(t)}>{t.name}</button>)}
              </div>
            )}
          </div>
          <button className="round" aria-label="New blank note" onClick={() => createNote(TEMPLATES[0])}><SquarePen size={16} /></button>
        </div>
      </aside>

      <main className="main">
        <div className="topbar">
          {!sideOpen && <button className="icon" aria-label="Open sidebar" onClick={() => setSideOpen(true)}><PanelLeft size={16} /></button>}
          <button className="crumb" onClick={() => pick("all")}>🎓 Student Space</button>
          {crumbSubject && (
            <>
              <ChevronRight size={14} className="sep" />
              <button className="crumb" onClick={() => pick(crumbSubject)}>{ICONS[crumbSubject]} {crumbSubject}</button>
            </>
          )}
          {editing && (
            <>
              <ChevronRight size={14} className="sep" />
              <span className="crumb cur">{editing.title || "Untitled"}</span>
            </>
          )}
        </div>

        <div className="pane">
          {editing ? (
            <Editor note={editing} onBack={() => setEditId(null)}
              onPatch={(p) => patchNote(editing.id, p)}
              onDelete={() => { setNotes((ns) => ns.filter((n) => n.id !== editing.id)); setEditId(null); }} />
          ) : (
            <>
              <div className="phead">
                <span className="bigicon">{subject === "all" ? "🎓" : ICONS[subject]}</span>
                <h1 className="serif">{title}</h1>
              </div>
              <div className="tabs">
                {TABS.map(([k, label, Icon]) => (
                  <button key={k} className={view === k ? "on" : ""} onClick={() => setView(k)}><Icon size={15} /> {label}</button>
                ))}
                <span className="grow" />
                {view === "notes" && (
                  <>
                    <button className="icon" aria-label="Sort notes" title={sort === "az" ? "Sorted A to Z" : "Sorted by recent"} onClick={() => setSort((s) => (s === "az" ? "recent" : "az"))}><ArrowDownUp size={16} /></button>
                    <label className="search"><Search size={14} /><input id="note-search" placeholder="Search" value={query} onChange={(e) => setQuery(e.target.value)} /></label>
                  </>
                )}
              </div>

              {view === "notes" && (
                <div className="board">
                  {noteCols.map((s) => {
                    const i = Math.max(0, FOLDERS.indexOf(s));
                    const items = shown.filter((n) => n.subject === s);
                    return (
                      <section key={s} className="col" style={{ "--tint": TINTS[i % TINTS.length], "--dot": DOTS[i % DOTS.length] }}>
                        <div className="col-head"><span className="status"><i className="dot" />{s}</span><span className="count">{items.length}</span></div>
                        {items.map((n) => (
                          <article key={n.id} className="ncard" onClick={() => openNote(n.id)}>
                            <button className={`star ${n.starred ? "on" : ""}`} aria-label="Star note"
                              onClick={(e) => { e.stopPropagation(); patchNote(n.id, { starred: !n.starred }); }}>
                              <Star size={14} fill={n.starred ? "currentColor" : "none"} />
                            </button>
                            <h3 className="serif">{n.title}</h3>
                            <p>{n.body || "Empty note"}</p>
                          </article>
                        ))}
                        <button className="newpage" onClick={() => createNote(TEMPLATES[0], s)}><Plus size={14} /> New note</button>
                      </section>
                    );
                  })}
                </div>
              )}
              {view === "tasks" && <Board tasks={scopedTasks} setTasks={setTasks} subject={subject} />}
              {view === "calendar" && <Calendar tasks={scopedTasks} />}
            </>
          )}
        </div>
      </main>
    </div>
  );
}

function Board({ tasks, setTasks, subject }) {
  const [adding, setAdding] = useState(null);
  const [title, setTitle] = useState("");
  const [due, setDue] = useState(isoDate(1));
  const set = (id, p) => setTasks((all) => all.map((t) => (t.id === id ? { ...t, ...p } : t)));
  const move = (t, dir) => { const i = COLS.findIndex((c) => c[0] === t.status) + dir; if (COLS[i]) set(t.id, { status: COLS[i][0] }); };
  const add = (e, status) => {
    e.preventDefault();
    if (!title.trim()) return;
    setTasks((all) => [{ id: uid(), title: title.trim(), subject: subject === "all" ? SUBJECTS[0] : subject, due, status }, ...all]);
    setTitle(""); setAdding(null);
  };
  return (
    <div className="board">
      {COLS.map(([key, label, tint, dot]) => {
        const items = tasks.filter((t) => t.status === key);
        return (
          <section key={key} className="col" style={{ "--tint": tint, "--dot": dot }}>
            <div className="col-head"><span className="status"><i className="dot" />{label}</span><span className="count">{items.length}</span></div>
            {items.map((t) => (
              <div key={t.id} className="tcard">
                <span className="t-title">{t.title}</span>
                <div className="tmeta">
                  <span className="tag">{t.subject}</span>
                  <span className={`due ${key !== "done" && t.due < isoDate(0) ? "late" : ""}`}>{fmt(t.due)}</span>
                </div>
                <div className="tact">
                  <button aria-label="Move left" disabled={key === "todo"} onClick={() => move(t, -1)}><ChevronLeft size={14} /></button>
                  <button aria-label="Move right" disabled={key === "done"} onClick={() => move(t, 1)}><ChevronRight size={14} /></button>
                  <button aria-label="Delete task" onClick={() => setTasks((all) => all.filter((x) => x.id !== t.id))}><Trash2 size={13} /></button>
                </div>
              </div>
            ))}
            {adding === key ? (
              <form className="tcard add" onSubmit={(e) => add(e, key)}>
                <input autoFocus placeholder="Task name" value={title} onChange={(e) => setTitle(e.target.value)} />
                <input type="date" value={due} onChange={(e) => setDue(e.target.value)} aria-label="Due date" />
                <div className="add-row"><button className="primary">Add</button><button type="button" className="ghost" onClick={() => setAdding(null)}>Cancel</button></div>
              </form>
            ) : (
              <button className="newpage" onClick={() => setAdding(key)}><Plus size={14} /> New task</button>
            )}
          </section>
        );
      })}
    </div>
  );
}