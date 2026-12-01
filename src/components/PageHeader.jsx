import { useState, useRef } from "react";
import DefaultIcon from "./DefaultIcon";
import IconPicker from "./IconPicker";

export default function PageHeader({ page, onChange, bodyRef }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="page-header">
      <div className="header-actions">
        {!page.icon && (
          <button className="add-icon" onClick={() => setOpen(true)}>
            ☺ Add icon
          </button>
        )}
      </div>

      {page.icon && (
        <button className="page-icon-big" onClick={() => setOpen(true)}>
          {page.icon}
        </button>
      )}
      {open && <IconPicker onPick={(i) => onChange({ icon: i })} onClose={() => setOpen(false)} />}

      <input
        className="page-title"
        placeholder="Untitled"
        value={page.title}
        autoFocus={!page.title}
        onChange={(e) => onChange({ title: e.target.value })}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            bodyRef.current?.focus();
          }
        }}
      />
    </div>
  );
}