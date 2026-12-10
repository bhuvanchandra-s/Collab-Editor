import DefaultIcon from "../components/DefaultIcon";
import { USER, fmtDate, localKey } from "../data";

function Stat({ d, value, label }) {
  return (
    <div className="stat-card">
      <div className="stat-icon">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
             strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
      </div>
      <div className="stat-value"><b>{value}</b><span>{label}</span></div>
    </div>
  );
}

export default function Home({ pages, tasks, activity, onOpenPage, onNav, onToggleTask }) {
  const today = localKey();
  const done = tasks.filter((t) => t.done).length;
  const scheduled = tasks.filter((t) => !t.done && t.due).length;
  const pct = tasks.length ? Math.round((done / tasks.length) * 100) : 0;
  const todays = tasks.filter((t) => !t.done && t.due && t.due <= today);
  // pages whose "Due date" property is today or overdue and not Done also count as today's work
  const dueNotes = pages.filter((p) => p.props.due && p.props.due <= today && p.props.status !== "Done");
  const dueCount = todays.length + dueNotes.length;

  const cells = [];
  for (let i = 97; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const n = activity[localKey(d)] || 0;
    const level = n === 0 ? 0 : n < 5 ? 1 : n < 15 ? 2 : 3;
    cells.push(<span key={i} className={"heat l" + level} title={`${localKey(d)}: ${n}`} />);
  }

  return (
    <div className="home">
      <div className="eyebrow">Your workspace</div>
      <h1 className="greeting">Good to see you, {USER.name}.</h1>
      <p className="lede">What you create, schedule and complete becomes part of your academic progress.</p>

      <div className="stats">
        <Stat d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8 12l3 3 5-6" value={done} label="Completed" />
        <Stat d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4" value={scheduled} label="Scheduled" />
        <Stat d="M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-9z" value={pct + "%"} label="Completion" />
        <Stat d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6" value={pages.length} label="Pages" />
      </div>

      <div className="two-col">
        <section className="card">
          <div className="card-head">
            <div>
              <h3>Activity</h3>
              <div className="muted">Your workspace activity</div>
            </div>
            <button className="link-green" onClick={() => onNav("progress")}>View progress ›</button>
          </div>
          <div className="heatmap">{cells}</div>
        </section>

        <section className="card">
          <div className="card-head">
            <div>
              <h3>Today's Tasks</h3>
              <div className="muted">{dueCount} {dueCount === 1 ? "item" : "items"}</div>
            </div>
          </div>
          {dueCount === 0 && <div className="empty">Nothing due today.</div>}
          {todays.map((t) => (
            <div className="task-row" key={t.id}>
              <input type="checkbox" checked={t.done} onChange={() => onToggleTask(t.id)} />
              <div>
                <div className="task-title">{t.title}</div>
                <div className="task-meta">{t.subject} · {fmtDate(t.due)}</div>
              </div>
            </div>
          ))}
          {dueNotes.map((p) => (
            <div className="task-row" key={p.id}>
              <span className="page-card-icon">{p.icon ? p.icon : <DefaultIcon size={16} />}</span>
              <div>
                <button className="task-title link-title" onClick={() => onOpenPage(p.id)}>{p.title || "Untitled"}</button>
                <div className="task-meta">{p.props.tag || "Page"} · {fmtDate(p.props.due)}</div>
              </div>
            </div>
          ))}
        </section>
      </div>

      <section className="card pages-card">
        <div className="card-head">
          <div>
            <h3>My Pages</h3>
            <div className="muted">Your workspaces</div>
          </div>
          <button className="link-green" onClick={() => onNav("pages")}>View all ›</button>
        </div>
        <div className="page-grid">
          {pages.slice(0, 6).map((p) => (
            <button key={p.id} className="page-card" onClick={() => onOpenPage(p.id)}>
              <span className="page-card-icon">{p.icon ? p.icon : <DefaultIcon size={20} />}</span>
              <span className="page-card-title">{p.title || "Untitled"}</span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
