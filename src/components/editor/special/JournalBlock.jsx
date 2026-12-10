import { uid } from "../blocks";
import { localKey, prettyDate } from "../../../utils/date";

export function JournalBlock({ block, onChange }) {
  const entries = block.entries || [];
  const hasToday = entries.some((e) => e.date === localKey());
  const addToday = () => {
    if (hasToday) return;
    onChange({ entries: [{ id: uid(), date: localKey(), text: "" }, ...entries] });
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
