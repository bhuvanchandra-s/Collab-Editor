import { useState } from "react";
import DefaultIcon from "../components/DefaultIcon";
import { TEMPLATES, fmtDate, localKey } from "../data";

const TITLES = {
  pages: "My Pages",
  tasks: "Tasks",
  calendar: "Calendar",
  progress: "Progress",
  templates: "Templates",
};

function PagesView({ pages, onOpenPage, onNewPage }) {
  return (
    <div className="page-grid big">
      {pages.map((p) => (
        <button key={p.id} className="page-card" onClick={() => onOpenPage(p.id)}>
          <span className="page-card-icon">{p.icon ? p.icon : <DefaultIcon size={20} />}</span>
          <span className="page-card-title">{p.title || "Untitled"}</span>
          <span className="muted small">{new Date(p.updatedAt).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</span>
        </button>
      ))}
      <button className="page-card add" onClick={() => onNewPage()}>+ New page</button>
    </div>
  );
}

function TasksView({ tasks, onToggleTask, onAddTask, onDeleteTask }) {
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [due, setDue] = useState(localKey());

  const submit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddTask({ title: title.trim(), subject: subject.trim() || "General", due });
    setTitle("");
  };

  return (
    <div>
      <form className="task-form" onSubmit={submit}>
        <input placeholder="New task" value={title} onChange={(e) => setTitle(e.target.value)} />
        <input placeholder="Subject" value={subject} onChange={(e) => setSubject(e.target.value)} />
        <input type="date" value={due} onChange={(e) => setDue(e.target.value)} />
        <button type="submit" className="btn">Add</button>
      </form>
      <div className="card">
        {tasks.length === 0 && <div className="empty">No tasks yet.</div>}
        {tasks.map((t) => (
          <div className="task-row" key={t.id}>
            <input type="checkbox" checked={t.done} onChange={() => onToggleTask(t.id)} />
            <div className="grow">
              <div className={"task-title" + (t.done ? " done" : "")}>{t.title}</div>
              <div className="task-meta">{t.subject}{t.due ? " · " + fmtDate(t.due) : ""}</div>
            </div>
            <button className="link-btn" onClick={() => onDeleteTask(t.id)}>Delete</button>
          </div>
        ))}
      </div>
    </div>
  );
}

function CalendarView({ tasks, pages, onOpenPage }) {
  const now = new Date();
  const y = now.getFullYear();
  const m = now.getMonth();
  const first = new Date(y, m, 1).getDay();
  const days = new Date(y, m + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < first; i++) cells.push(<div key={"e" + i} className="cal-cell empty" />);
  for (let d = 1; d <= days; d++) {
    const key = localKey(new Date(y, m, d));
    const list = tasks.filter((t) => t.due === key);
    const dueNotes = pages.filter((p) => p.props.due === key);
    cells.push(
      <div key={d} className={"cal-cell" + (d === now.getDate() ? " today" : "")}>
        <div className="cal-day">{d}</div>
        {list.slice(0, 2).map((t) => (
          <div key={t.id} className={"cal-task" + (t.done ? " done" : "")}>{t.title}</div>
        ))}
        {dueNotes.slice(0, 2).map((p) => (
          <button key={p.id} className={"cal-task page" + (p.props.status === "Done" ? " done" : "")}
            onClick={() => onOpenPage(p.id)}>{p.icon || "·"} {p.title || "Untitled"}</button>
        ))}
      </div>
    );
  }
  return (
    <div className="card">
      <h3 className="cal-title">{now.toLocaleDateString("en-GB", { month: "long", year: "numeric" })}</h3>
      <div className="cal-head">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => <div key={d}>{d}</div>)}
      </div>
      <div className="cal-grid">{cells}</div>
    </div>
  );
}

function ProgressView({ pages, tasks, activity }) {
  const done = tasks.filter((t) => t.done).length;
  const pct = tasks.length ? Math.round((done / tasks.length) * 100) : 0;
  let week = 0;
  for (let i = 0; i < 7; i++) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    week += activity[localKey(d)] || 0;
  }
  return (
    <div className="card">
      <div className="progress-row"><span>Task completion</span><b>{pct}%</b></div>
      <div className="bar"><div className="bar-fill" style={{ width: pct + "%" }} /></div>
      <div className="progress-row"><span>Pages created</span><b>{pages.length}</b></div>
      <div className="progress-row"><span>Edits this week</span><b>{week}</b></div>
      <div className="progress-row"><span>Tasks completed</span><b>{done} / {tasks.length}</b></div>
    </div>
  );
}

function TemplatesView({ onNewPage }) {
  return (
    <div className="page-grid big">
      {TEMPLATES.map((t) => (
        <button key={t.name} className="page-card" onClick={() => onNewPage(t)}>
          <span className="page-card-icon">{t.icon}</span>
          <span className="page-card-title">{t.name}</span>
          <span className="muted small">Use template</span>
        </button>
      ))}
    </div>
  );
}

export default function Space({ view, ...props }) {
  return (
    <div className="space">
      <h1 className="space-title">{TITLES[view]}</h1>
      {view === "pages" && <PagesView {...props} />}
      {view === "tasks" && <TasksView {...props} />}
      {view === "calendar" && <CalendarView {...props} />}
      {view === "progress" && <ProgressView {...props} />}
      {view === "templates" && <TemplatesView {...props} />}
    </div>
  );
}
