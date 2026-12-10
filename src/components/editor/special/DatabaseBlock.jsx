import { STATUSES, uid } from "../blocks";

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
