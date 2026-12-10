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
