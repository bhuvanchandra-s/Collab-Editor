import { useState } from "react";
import DefaultIcon from "./DefaultIcon";
import IconPicker from "./IconPicker";
import { COVERS } from "../data";
import { STATUSES } from "./editor/blocks";

export const coverStyle = (c) => {
  if (!c) return null;
  const g = COVERS.find((x) => x.id === c);
  if (g) return { background: g.css };
  return { backgroundImage: `url(${c})`, backgroundSize: "cover", backgroundPosition: "center" };
};

export default function PageHeader({ page, onChange }) {
  const [picking, setPicking] = useState(false);
  const [coverOpen, setCoverOpen] = useState(false);
  const [url, setUrl] = useState("");
  const props = page.props;
  const setProp = (k, v) => onChange({ props: { ...props, [k]: v } });

  return (
    <>
      {page.cover && (
        <div className="cover" style={coverStyle(page.cover)}>
          <div className="cover-actions">
            <button onClick={() => setCoverOpen((v) => !v)}>Change cover</button>
            <button onClick={() => onChange({ cover: null })}>Remove</button>
          </div>
        </div>
      )}

      <div className="page-header">
        <div className="page-icon-wrap">
          <button className="page-icon" onClick={() => setPicking((v) => !v)} title="Change icon">
            {page.icon ? <span>{page.icon}</span> : <DefaultIcon size={36} />}
          </button>
          {picking && (
            <IconPicker
              onPick={(icon) => { onChange({ icon }); setPicking(false); }}
              onRemove={() => { onChange({ icon: null }); setPicking(false); }}
              onClose={() => setPicking(false)}
            />
          )}
        </div>

        <div className="header-actions">
          {!page.cover && (
            <button className="link-btn" onClick={() => setCoverOpen((v) => !v)}>Add cover</button>
          )}
        </div>

        {coverOpen && (
          <div className="cover-picker">
            <div className="swatches">
              {COVERS.map((c) => (
                <button key={c.id} className="swatch" style={{ background: c.css }}
                  onClick={() => { onChange({ cover: c.id }); setCoverOpen(false); }} />
              ))}
            </div>
            <div className="cover-url">
              <input placeholder="Paste an image link" value={url} onChange={(e) => setUrl(e.target.value)} />
              <button className="btn" onClick={() => {
                if (url.trim()) { onChange({ cover: url.trim() }); setUrl(""); setCoverOpen(false); }
              }}>Set</button>
            </div>
            <button className="link-btn" onClick={() => setCoverOpen(false)}>Close</button>
          </div>
        )}

        <input
          className="page-title"
          value={page.title}
          placeholder="Untitled"
          onChange={(e) => onChange({ title: e.target.value })}
        />

        <div className="props">
          <div className="prop">
            <span className="prop-label">Status</span>
            <select className={"pill s" + STATUSES.indexOf(props.status)} value={props.status}
              onChange={(e) => setProp("status", e.target.value)}>
              {STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div className="prop">
            <span className="prop-label">Subject</span>
            <input className="prop-input" placeholder="Empty" value={props.tag}
              onChange={(e) => setProp("tag", e.target.value)} />
          </div>
          <div className="prop">
            <span className="prop-label">Due date</span>
            <input type="date" className="prop-input" value={props.due}
              onChange={(e) => setProp("due", e.target.value)} />
          </div>
        </div>
      </div>
    </>
  );
}
