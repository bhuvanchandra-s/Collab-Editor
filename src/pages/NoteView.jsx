import { useEffect, useRef, useState } from "react";
import PageHeader from "../components/PageHeader";
import BlockEditor from "../components/editor/BlockEditor";
import DefaultIcon from "../components/DefaultIcon";
import { pageToMarkdown, downloadText } from "../exportMarkdown";
import { uid } from "../components/editor/blocks";
import { USER } from "../data";

const FONTS = [
  { id: "default", label: "Default" },
  { id: "serif", label: "Serif" },
  { id: "mono", label: "Mono" },
];

export default function NoteView({
  page, pages, onUpdate, onDelete, onDuplicate, onToggleFavorite, onOpenPage, onNewSubpage,
}) {
  const [menu, setMenu] = useState(null); // "style" | "more"
  const [comment, setComment] = useState("");
  const wrap = useRef(null);

  useEffect(() => {
    if (!menu) return;
    const close = (e) => {
      if (wrap.current && !wrap.current.contains(e.target)) setMenu(null);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [menu]);

  const crumbs = [];
  let cur = page;
  while (cur && cur.parentId) {
    cur = pages.find((p) => p.id === cur.parentId);
    if (cur) crumbs.unshift(cur);
  }
  const children = pages.filter((p) => p.parentId === page.id);

  const cls = [
    "note-view",
    page.font === "serif" ? "font-serif" : page.font === "mono" ? "font-mono" : "",
    page.small ? "small" : "",
    page.full ? "full" : "",
  ].join(" ");

  const addComment = () => {
    if (!comment.trim()) return;
    onUpdate(page.id, {
      comments: [...(page.comments || []), { id: uid(), text: comment.trim(), author: USER.name, at: Date.now() }],
    });
    setComment("");
  };

  return (
    <div className={cls}>
      <div className="note-toolbar">
        <div className="crumbs">
          {crumbs.map((c) => (
            <span key={c.id} className="crumb">
              <button onClick={() => onOpenPage(c.id)}>{c.title || "Untitled"}</button>
              <i>/</i>
            </span>
          ))}
          <span className="crumb current">
            {page.icon ? <span>{page.icon}</span> : <DefaultIcon size={12} />}
            {page.title || "Untitled"}
          </span>
        </div>

        <div className="toolbar-right" ref={wrap}>
          <button className="tool-btn" title="Favorite" onClick={() => onToggleFavorite(page.id)}>
            {page.favorite ? "★" : "☆"}
          </button>
          <button className="tool-btn" onClick={() => setMenu(menu === "style" ? null : "style")}>Aa</button>
          <button className="tool-btn" onClick={() => setMenu(menu === "more" ? null : "more")}>···</button>

          {menu === "style" && (
            <div className="popover">
              <div className="pop-label">Font</div>
              <div className="pop-row">
                {FONTS.map((f) => (
                  <button key={f.id} className={"pop-chip" + (page.font === f.id ? " on" : "")}
                    onClick={() => onUpdate(page.id, { font: f.id })}>{f.label}</button>
                ))}
              </div>
              <label className="pop-toggle">
                <span>Small text</span>
                <input type="checkbox" checked={page.small} onChange={() => onUpdate(page.id, { small: !page.small })} />
              </label>
              <label className="pop-toggle">
                <span>Full width</span>
                <input type="checkbox" checked={page.full} onChange={() => onUpdate(page.id, { full: !page.full })} />
              </label>
            </div>
          )}

          {menu === "more" && (
            <div className="popover">
              <button className="pop-item" onClick={() => { onNewSubpage(page.id); setMenu(null); }}>Add sub-page</button>
              <button className="pop-item" onClick={() => { onDuplicate(page.id); setMenu(null); }}>Duplicate</button>
              <button className="pop-item" onClick={() => {
                downloadText((page.title || "Untitled") + ".md", pageToMarkdown(page));
                setMenu(null);
              }}>Export as Markdown</button>
              <button className="pop-item danger" onClick={() => {
                const subs = children.length ? ` and its ${children.length} sub-page(s)` : "";
                if (window.confirm(`Delete "${page.title || "Untitled"}"${subs}? This cannot be undone.`)) onDelete(page.id);
                setMenu(null);
              }}>Delete page</button>
            </div>
          )}
        </div>
      </div>

      <PageHeader page={page} onChange={(patch) => onUpdate(page.id, patch)} />
      <BlockEditor blocks={page.blocks} onChange={(blocks) => onUpdate(page.id, { blocks })} />

      {children.length > 0 && (
        <div className="subpages">
          <div className="sub-label">Sub-pages</div>
          {children.map((c) => (
            <button key={c.id} className="sub-item" onClick={() => onOpenPage(c.id)}>
              {c.icon ? <span>{c.icon}</span> : <DefaultIcon size={14} />}
              <span>{c.title || "Untitled"}</span>
            </button>
          ))}
        </div>
      )}

      <div className="comments">
        <div className="sub-label">Comments</div>
        {(page.comments || []).map((c) => (
          <div className="comment" key={c.id}>
            <div className="comment-meta">
              {c.author ? c.author + " · " : ""}{new Date(c.at).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
              <button className="link-btn" onClick={() =>
                onUpdate(page.id, { comments: page.comments.filter((x) => x.id !== c.id) })}>Delete</button>
            </div>
            <div>{c.text}</div>
          </div>
        ))}
        <div className="comment-add">
          <input placeholder="Add a comment" value={comment} onChange={(e) => setComment(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addComment()} />
          <button className="btn" onClick={addComment}>Post</button>
        </div>
      </div>
    </div>
  );
}
