import { useState } from "react";
import { STATUSES, uid } from "./blocks";

const pad = (n) => String(n).padStart(2, "0");
const keyOf = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const todayKey = () => keyOf(new Date());
const prettyDate = (k) =>
  new Date(k + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

/* ---------------- Table ---------------- */
export function TableBlock({ block, onChange }) {
  const rows = block.rows;
  const setCell = (r, c, v) =>
    onChange({ rows: rows.map((row, i) => (i === r ? row.map((x, j) => (j === c ? v : x)) : row)) });
  return (
    <div className="sb-table-wrap">
      <div className="sb-scroll">
        <table className="sb-table">
          <tbody>
            {rows.map((row, r) => (
              <tr key={r}>
                {row.map((cell, c) => (
                  <td key={c} className={block.header && r === 0 ? "head" : ""}>
                    <input value={cell} onChange={(e) => setCell(r, c, e.target.value)} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="sb-tools">
        <button onClick={() => onChange({ rows: [...rows, Array(rows[0].length).fill("")] })}>+ Row</button>
        <button onClick={() => onChange({ rows: rows.map((r) => [...r, ""]) })}>+ Column</button>
        <button onClick={() => rows.length > 1 && onChange({ rows: rows.slice(0, -1) })}>− Row</button>
        <button onClick={() => rows[0].length > 1 && onChange({ rows: rows.map((r) => r.slice(0, -1)) })}>− Column</button>
        <button onClick={() => onChange({ header: !block.header })}>
          {block.header ? "Header on" : "Header off"}
        </button>
      </div>
    </div>
  );
}

/* ---------------- Image / Video / Bookmark ---------------- */
const ytId = (u) => {
  const m = u.match(/(?:youtu\.be\/|v=|embed\/)([\w-]{11})/);
  return m ? m[1] : null;
};
const hostOf = (u) => {
  try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return u; }
};

export function MediaBlock({ block, onChange }) {
  const [draft, setDraft] = useState("");
  const { type, url, caption } = block;

  const setUrl = () => {
    if (!draft.trim()) return;
    onChange({ url: draft.trim() });
    setDraft("");
  };
  const upload = (e) => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    if (f.size > 1.5 * 1024 * 1024) {
      alert("Image is over 1.5 MB. Paste an image link instead.");
      return;
    }
    const r = new FileReader();
    r.onload = () => onChange({ url: r.result });
    r.readAsDataURL(f);
  };

  if (!url) {
    const ph = type === "image" ? "Paste an image link" : type === "video" ? "Paste a YouTube or video link" : "Paste a link";
    return (
      <div className="sb-empty">
        <input
          placeholder={ph}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && setUrl()}
        />
        <button className="sb-btn" onClick={setUrl}>Add</button>
        {type === "image" && (
          <label className="sb-btn">
            Upload
            <input type="file" accept="image/*" hidden onChange={upload} />
          </label>
        )}
      </div>
    );
  }

  if (type === "bookmark") {
    return (
      <div className="sb-media">
        <a className="sb-bookmark" href={url} target="_blank" rel="noreferrer">
          <div className="sb-bm-host">{hostOf(url)}</div>
          <div className="sb-bm-url">{url}</div>
        </a>
        <button className="sb-link" onClick={() => onChange({ url: "" })}>Replace</button>
      </div>
    );
  }

  const id = type === "video" ? ytId(url) : null;
  return (
    <div className="sb-media">
      {type === "image" && <img className="sb-img" src={url} alt={caption || ""} />}
      {type === "video" && id && (
        <iframe className="sb-video" src={`https://www.youtube.com/embed/${id}`} title="Video" allowFullScreen />
      )}
      {type === "video" && !id && <video className="sb-video" src={url} controls />}
      <div className="sb-caption-row">
        <input
          className="sb-caption"
          placeholder="Add a caption"
          value={caption || ""}
          onChange={(e) => onChange({ caption: e.target.value })}
        />
        <button className="sb-link" onClick={() => onChange({ url: "" })}>Replace</button>
      </div>
    </div>
  );
}

/* ---------------- Columns ---------------- */
export function ColumnsBlock({ block, onChange }) {
  const cols = block.cols || ["", ""];
  return (
    <div className="sb-cols">
      {cols.map((c, i) => (
        <textarea
          key={i}
          rows={4}
          placeholder={`Column ${i + 1}`}
          value={c}
          onChange={(e) => onChange({ cols: cols.map((x, j) => (j === i ? e.target.value : x)) })}
        />
      ))}
    </div>
  );
}

/* ---------------- Table of contents ---------------- */
export function TocBlock({ blocks }) {
  const heads = blocks.filter((b) => ["h1", "h2", "h3"].includes(b.type) && b.text.trim());
  if (!heads.length) return <div className="sb-toc muted-line">Add headings and they appear here.</div>;
  return (
    <div className="sb-toc">
      {heads.map((h) => (
        <button
          key={h.id}
          className={"toc-" + h.type}
          onClick={() => document.getElementById("blk-" + h.id)?.scrollIntoView({ behavior: "smooth", block: "center" })}
        >
          {h.text}
        </button>
      ))}
    </div>
  );
}

/* ---------------- Calendar ---------------- */
export function CalendarBlock({ block, onChange }) {
  const [offset, setOffset] = useState(0);
  const [sel, setSel] = useState(todayKey());
  const [text, setText] = useState("");
  const events = block.events || [];

  const now = new Date();
  const base = new Date(now.getFullYear(), now.getMonth() + offset, 1);
  const y = base.getFullYear();
  const m = base.getMonth();
  const first = base.getDay();
  const days = new Date(y, m + 1, 0).getDate();
  const dayKey = (d) => `${y}-${pad(m + 1)}-${pad(d)}`;

  const add = () => {
    if (!text.trim()) return;
    onChange({ events: [...events, { id: uid(), date: sel, text: text.trim() }] });
    setText("");
  };

  const cells = [];
  for (let i = 0; i < first; i++) cells.push(<div key={"e" + i} className="cal-mini-cell empty" />);
  for (let d = 1; d <= days; d++) {
    const k = dayKey(d);
    const has = events.some((e) => e.date === k);
    cells.push(
      <button
        key={d}
        className={"cal-mini-cell" + (k === todayKey() ? " today" : "") + (k === sel ? " sel" : "")}
        onClick={() => setSel(k)}
      >
        {d}
        {has && <i className="dot" />}
      </button>
    );
  }
  const todays = events.filter((e) => e.date === sel);

  return (
    <div className="sb-cal">
      <div className="sb-cal-head">
        <button onClick={() => setOffset(offset - 1)}>‹</button>
        <b>{base.toLocaleDateString("en-GB", { month: "long", year: "numeric" })}</b>
        <button onClick={() => setOffset(offset + 1)}>›</button>
      </div>
      <div className="sb-cal-week">{["S", "M", "T", "W", "T", "F", "S"].map((d, i) => <span key={i}>{d}</span>)}</div>
      <div className="sb-cal-grid">{cells}</div>
      <div className="sb-cal-day">
        <div className="sb-cal-date">{prettyDate(sel)}</div>
        {todays.length === 0 && <div className="muted-line">No events.</div>}
        {todays.map((e) => (
          <div className="sb-event" key={e.id}>
            <span>{e.text}</span>
            <button className="sb-link" onClick={() => onChange({ events: events.filter((x) => x.id !== e.id) })}>Remove</button>
          </div>
        ))}
        <div className="sb-add-row">
          <input
            placeholder="Add an event"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && add()}
          />
          <button className="sb-btn" onClick={add}>Add</button>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Journal ---------------- */
export function JournalBlock({ block, onChange }) {
  const entries = block.entries || [];
  const hasToday = entries.some((e) => e.date === todayKey());
  const addToday = () => {
    if (hasToday) return;
    onChange({ entries: [{ id: uid(), date: todayKey(), text: "" }, ...entries] });
  };
  const setText = (id, text) => onChange({ entries: entries.map((e) => (e.id === id ? { ...e, text } : e)) });
  return (
    <div className="sb-journal">
      <div className="sb-journal-head">
        <b>Journal</b>
        <button className="sb-btn" onClick={addToday} disabled={hasToday}>
          {hasToday ? "Today's entry added" : "+ Today's entry"}
        </button>
      </div>
      {entries.length === 0 && <div className="muted-line">No entries yet.</div>}
      {entries.map((e) => (
        <div className="sb-entry" key={e.id}>
          <div className="sb-entry-date">
            {prettyDate(e.date)}
            <button className="sb-link" onClick={() => onChange({ entries: entries.filter((x) => x.id !== e.id) })}>Delete</button>
          </div>
          <textarea
            rows={3}
            placeholder="How did today go?"
            value={e.text}
            onChange={(ev) => setText(e.id, ev.target.value)}
          />
        </div>
      ))}
    </div>
  );
}

/* ---------------- Database (table + board) ---------------- */
export function DatabaseBlock({ block, onChange }) {
  const rows = block.rows || [];
  const view = block.view || "table";
  const setRow = (id, patch) => onChange({ rows: rows.map((r) => (r.id === id ? { ...r, ...patch } : r)) });
  const addRow = (status = "Not started") =>
    onChange({ rows: [...rows, { id: uid(), title: "", status, date: "" }] });
  const delRow = (id) => onChange({ rows: rows.filter((r) => r.id !== id) });
  const statusSelect = (r) => (
    <select className={"pill s" + STATUSES.indexOf(r.status)} value={r.status} onChange={(e) => setRow(r.id, { status: e.target.value })}>
      {STATUSES.map((s) => <option key={s}>{s}</option>)}
    </select>
  );

  return (
    <div className="sb-db">
      <div className="sb-db-head">
        <b>Tasks</b>
        <div className="sb-seg">
          <button className={view === "table" ? "on" : ""} onClick={() => onChange({ view: "table" })}>Table</button>
          <button className={view === "board" ? "on" : ""} onClick={() => onChange({ view: "board" })}>Board</button>
        </div>
      </div>

      {view === "table" && (
        <div className="sb-scroll">
          <table className="sb-db-table">
            <thead><tr><th>Name</th><th>Status</th><th>Date</th><th /></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td><input placeholder="Untitled" value={r.title} onChange={(e) => setRow(r.id, { title: e.target.value })} /></td>
                  <td>{statusSelect(r)}</td>
                  <td><input type="date" value={r.date} onChange={(e) => setRow(r.id, { date: e.target.value })} /></td>
                  <td><button className="sb-link" onClick={() => delRow(r.id)}>✕</button></td>
                </tr>
              ))}
            </tbody>
          </table>
          <button className="sb-link add" onClick={() => addRow()}>+ New</button>
        </div>
      )}

      {view === "board" && (
        <div className="sb-board">
          {STATUSES.map((s) => (
            <div className="sb-col" key={s}>
              <div className="sb-col-title">{s}</div>
              {rows.filter((r) => r.status === s).map((r) => (
                <div className="sb-card" key={r.id}>
                  <input placeholder="Untitled" value={r.title} onChange={(e) => setRow(r.id, { title: e.target.value })} />
                  <div className="sb-card-row">
                    {statusSelect(r)}
                    <button className="sb-link" onClick={() => delRow(r.id)}>✕</button>
                  </div>
                </div>
              ))}
              <button className="sb-link add" onClick={() => addRow(s)}>+ New</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
