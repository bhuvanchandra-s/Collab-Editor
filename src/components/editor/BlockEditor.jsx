import { useEffect, useRef, useState } from "react";
import { BLOCK_TYPES, CONTINUES, SHORTCUTS, TEXT_TYPES, makeBlock, uid } from "./blocks";
import {
  TableBlock, MediaBlock, ColumnsBlock, TocBlock, CalendarBlock, JournalBlock, DatabaseBlock,
} from "./special";
import "./BlockEditor.css";

const LANGS = ["javascript", "python", "java", "c", "cpp", "sql", "html", "css", "bash", "text"];

const PLACEHOLDERS = {
  h1: "Heading 1", h2: "Heading 2", h3: "Heading 3",
  todo: "To-do", bullet: "List item", numbered: "List item", toggle: "Toggle",
  quote: "Quote", callout: "Callout", code: "Code", text: "Type '/' for blocks",
};

function AutoArea({ value, onChange, placeholder, className }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (el) {
      el.style.height = "auto";
      el.style.height = el.scrollHeight + "px";
    }
  }, [value]);
  return (
    <textarea ref={ref} rows={1} className={className} value={value}
      placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
  );
}

function TextBlock({ block, number, isLast, inputRef, onText, onKeyDown, onPatch }) {
  const local = useRef(null);
  const setRef = (el) => {
    local.current = el;
    inputRef(el);
  };
  useEffect(() => {
    const el = local.current;
    if (el) {
      el.style.height = "auto";
      el.style.height = el.scrollHeight + "px";
    }
  }, [block.text, block.type]);

  const showHint = block.type === "text" && isLast && block.text === "";

  return (
    <>
      <div className={`blk blk-${block.type}${showHint ? " show-hint" : ""}`}>
        {block.type === "todo" && (
          <input type="checkbox" className="blk-check" checked={!!block.checked}
            onChange={() => onPatch({ checked: !block.checked })} />
        )}
        {block.type === "bullet" && <span className="blk-marker">•</span>}
        {block.type === "numbered" && <span className="blk-marker">{number}.</span>}
        {block.type === "toggle" && (
          <button className="blk-toggle" onClick={() => onPatch({ open: !block.open })}>
            {block.open ? "▾" : "▸"}
          </button>
        )}
        {block.type === "callout" && <span className="blk-emoji">💡</span>}
        <textarea
          ref={setRef}
          rows={1}
          value={block.text}
          placeholder={PLACEHOLDERS[block.type]}
          spellCheck={block.type !== "code"}
          className={block.checked ? "blk-input done" : "blk-input"}
          onChange={(e) => onText(e.target.value)}
          onKeyDown={onKeyDown}
        />
        {block.type === "code" && (
          <select className="lang" value={block.lang || "text"} onChange={(e) => onPatch({ lang: e.target.value })}>
            {LANGS.map((l) => <option key={l}>{l}</option>)}
          </select>
        )}
      </div>
      {block.type === "toggle" && block.open && (
        <div className="blk-toggle-body">
          <AutoArea className="blk-input" placeholder="Empty toggle. Write inside." value={block.body || ""}
            onChange={(v) => onPatch({ body: v })} />
        </div>
      )}
    </>
  );
}

export default function BlockEditor({ blocks, onChange }) {
  const [menu, setMenu] = useState(null);
  const [focusId, setFocusId] = useState(null);
  const [dragId, setDragId] = useState(null);
  const [overId, setOverId] = useState(null);
  const [handleFor, setHandleFor] = useState(null);
  const refs = useRef({});

  const focusStart = useRef(false);

  useEffect(() => {
    if (focusId && refs.current[focusId]) {
      const el = refs.current[focusId];
      el.focus();
      if (focusStart.current) el.setSelectionRange(0, 0);
      focusStart.current = false;
      setFocusId(null);
    }
  }, [focusId, blocks]);

  useEffect(() => {
    if (!handleFor) return;
    const close = (e) => {
      if (!e.target.closest(".handle-menu") && !e.target.closest(".handle")) setHandleFor(null);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [handleFor]);

  const patch = (id, changes) =>
    onChange(blocks.map((b) => (b.id === id ? { ...b, ...changes } : b)));

  const insertAfter = (id, block) => {
    const i = blocks.findIndex((b) => b.id === id);
    const next = [...blocks];
    next.splice(i + 1, 0, block);
    onChange(next);
    setFocusId(block.id);
  };

  const filtered = menu
    ? BLOCK_TYPES.filter((t) =>
        (t.label + " " + t.type + " " + t.hint).toLowerCase().includes(menu.query.toLowerCase())
      )
    : [];

  const applyType = (id, type) => {
    setMenu(null);
    const i = blocks.findIndex((b) => b.id === id);
    const next = [...blocks];
    next[i] = { ...makeBlock(type), id };
    const textual = TEXT_TYPES.includes(type);
    if (!textual && (i === blocks.length - 1 || type === "divider")) {
      const fresh = makeBlock("text");
      next.splice(i + 1, 0, fresh);
      onChange(next);
      setFocusId(fresh.id);
      return;
    }
    onChange(next);
    if (textual) setFocusId(id);
  };

  const handleText = (block, value) => {
    if (block.type === "text" && SHORTCUTS[value]) {
      return applyType(block.id, SHORTCUTS[value]);
    }
    patch(block.id, { text: value });
    if (block.type === "text" && value.startsWith("/")) {
      setMenu({ id: block.id, query: value.slice(1), index: 0 });
    } else if (menu && menu.id === block.id) {
      setMenu(null);
    }
  };

  const addBelow = (id) => {
    const fresh = { ...makeBlock("text"), text: "/" };
    insertAfter(id, fresh);
    setMenu({ id: fresh.id, query: "", index: 0 });
  };

  const moveBlock = (from, to) => {
    if (!from || from === to) return;
    const fi = blocks.findIndex((b) => b.id === from);
    const ti = blocks.findIndex((b) => b.id === to);
    if (fi < 0 || ti < 0) return;
    const next = [...blocks];
    const [m] = next.splice(fi, 1);
    next.splice(ti, 0, m);
    onChange(next);
  };

  const shift = (id, dir) => {
    const i = blocks.findIndex((b) => b.id === id);
    const j = i + dir;
    if (j < 0 || j >= blocks.length) return;
    const next = [...blocks];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };

  const duplicate = (id) => {
    const i = blocks.findIndex((b) => b.id === id);
    const copy = { ...JSON.parse(JSON.stringify(blocks[i])), id: uid() };
    const next = [...blocks];
    next.splice(i + 1, 0, copy);
    onChange(next);
  };

  const remove = (id) => {
    const next = blocks.filter((b) => b.id !== id);
    onChange(next.length ? next : [makeBlock("text")]);
  };

  const handleKeyDown = (e, block, i) => {
    if (menu && menu.id === block.id && filtered.length) {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        return setMenu({ ...menu, index: (menu.index + 1) % filtered.length });
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        return setMenu({ ...menu, index: (menu.index - 1 + filtered.length) % filtered.length });
      }
      if (e.key === "Enter") {
        e.preventDefault();
        return applyType(block.id, filtered[menu.index].type);
      }
      if (e.key === "Escape") return setMenu(null);
    }

    if (e.key === "Enter" && !e.shiftKey && block.type !== "code") {
      e.preventDefault();
      if (CONTINUES.includes(block.type) && block.text === "") {
        return patch(block.id, { type: "text" });
      }
      // Split the block at the caret: text before stays, text after moves to the new block.
      const type = CONTINUES.includes(block.type) ? block.type : "text";
      const ta = e.target;
      const before = block.text.slice(0, ta.selectionStart);
      const after = block.text.slice(ta.selectionEnd);
      const fresh = makeBlock(type, after);
      const next = blocks.map((b) => (b.id === block.id ? { ...b, text: before } : b));
      next.splice(i + 1, 0, fresh);
      onChange(next);
      focusStart.current = true;
      setFocusId(fresh.id);
      return;
    }

    if (e.key === "Backspace" && block.text === "") {
      e.preventDefault();
      if (block.type !== "text") return patch(block.id, { type: "text" });
      if (blocks.length > 1) {
        const prev = blocks[i - 1] || blocks[i + 1];
        onChange(blocks.filter((b) => b.id !== block.id));
        if (TEXT_TYPES.includes(prev.type)) setFocusId(prev.id);
      }
      return;
    }

    const el = e.target;
    const textual = (b) => b && TEXT_TYPES.includes(b.type);
    if (e.key === "ArrowUp" && el.selectionStart === 0 && textual(blocks[i - 1])) {
      e.preventDefault();
      refs.current[blocks[i - 1].id]?.focus();
    }
    if (e.key === "ArrowDown" && el.selectionEnd === el.value.length && textual(blocks[i + 1])) {
      e.preventDefault();
      refs.current[blocks[i + 1].id]?.focus();
    }
  };

  const renderBody = (block, i, number) => {
    const up = (c) => patch(block.id, c);
    switch (block.type) {
      case "divider": return <hr className="blk-divider" />;
      case "table": return <TableBlock block={block} onChange={up} />;
      case "image":
      case "video":
      case "bookmark": return <MediaBlock block={block} onChange={up} />;
      case "columns": return <ColumnsBlock block={block} onChange={up} />;
      case "toc": return <TocBlock blocks={blocks} />;
      case "calendar": return <CalendarBlock block={block} onChange={up} />;
      case "journal": return <JournalBlock block={block} onChange={up} />;
      case "database": return <DatabaseBlock block={block} onChange={up} />;
      default:
        return (
          <TextBlock
            block={block}
            number={number}
            isLast={i === blocks.length - 1}
            inputRef={(el) => (refs.current[block.id] = el)}
            onText={(v) => handleText(block, v)}
            onKeyDown={(e) => handleKeyDown(e, block, i)}
            onPatch={up}
          />
        );
    }
  };

  let run = 0;
  let lastGroup = null;
  return (
    <div className="editor">
      {blocks.map((block, i) => {
        run = block.type === "numbered" ? run + 1 : 0;
        lastGroup = null;
        return (
          <div
            key={block.id}
            id={"blk-" + block.id}
            className={"blk-wrap" + (overId === block.id && dragId && dragId !== block.id ? " drop-target" : "")}
            onDragOver={(e) => {
              if (dragId) {
                e.preventDefault();
                setOverId(block.id);
              }
            }}
            onDrop={(e) => {
              e.preventDefault();
              moveBlock(dragId, block.id);
              setDragId(null);
              setOverId(null);
            }}
          >
            <div className="blk-gutter">
              <button className="gutter-btn" title="Add block below" onClick={() => addBelow(block.id)}>+</button>
              <button
                className="gutter-btn handle"
                title="Drag to move, click for options"
                draggable
                onDragStart={(e) => {
                  setDragId(block.id);
                  e.dataTransfer.effectAllowed = "move";
                  e.dataTransfer.setData("text/plain", block.id);
                }}
                onDragEnd={() => { setDragId(null); setOverId(null); }}
                onClick={() => setHandleFor(handleFor === block.id ? null : block.id)}
              >
                ⋮⋮
              </button>
            </div>

            {handleFor === block.id && (
              <div className="handle-menu">
                <button onClick={() => { remove(block.id); setHandleFor(null); }}>Delete</button>
                <button onClick={() => { duplicate(block.id); setHandleFor(null); }}>Duplicate</button>
                <button onClick={() => { shift(block.id, -1); setHandleFor(null); }}>Move up</button>
                <button onClick={() => { shift(block.id, 1); setHandleFor(null); }}>Move down</button>
              </div>
            )}

            {renderBody(block, i, run)}

            {menu && menu.id === block.id && filtered.length > 0 && (
              <div className="slash-menu">
                {filtered.map((t, idx) => {
                  const showGroup = t.group !== lastGroup;
                  lastGroup = t.group;
                  return (
                    <div key={t.type}>
                      {showGroup && <div className="slash-title">{t.group}</div>}
                      <button
                        className={idx === menu.index ? "slash-item active" : "slash-item"}
                        onMouseDown={(e) => {
                          e.preventDefault();
                          applyType(block.id, t.type);
                        }}
                      >
                        <span className="slash-label">{t.label}</span>
                        <span className="slash-hint">{t.hint}</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
