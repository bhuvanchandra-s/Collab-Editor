import { useState } from "react";
import { uid } from "../blocks";
import { pad, localKey, prettyDate } from "../../../utils/date";

export function CalendarBlock({ block, onChange }) {
  const [offset, setOffset] = useState(0);
  const [sel, setSel] = useState(localKey());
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
        className={"cal-mini-cell" + (k === localKey() ? " today" : "") + (k === sel ? " sel" : "")}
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
