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
