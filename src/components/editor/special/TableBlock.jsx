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
