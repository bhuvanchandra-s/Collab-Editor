import { useState } from "react";

const ytId = (u) => {
  const m = u.match(/(?:youtu\.be\/|v=|embed\/)([\w-]{11})/);
  return m ? m[1] : null;
};
const hostOf = (u) => {
  try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return u; }
};

export function MediaBlock({ block, onChange }) {
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const { type, url, caption } = block;

  const setUrl = () => {
    if (!draft.trim()) return;
    onChange({ url: draft.trim() });
    setDraft("");
  };
  const upload = (e) => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    if (f.size > 1.5 * 1024 * 1024) {
      setError("Image is over 1.5 MB. Paste an image link instead.");
      return;
    }
    setError("");
    const r = new FileReader();
    r.onload = () => onChange({ url: r.result });
    r.readAsDataURL(f);
  };

  if (!url) {
    const ph = type === "image" ? "Paste an image link" : type === "video" ? "Paste a YouTube or video link" : "Paste a link";
    return (
      <div>
      <div className="sb-empty">
        <input
          placeholder={ph}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && setUrl()}
        />
        <button className="sb-btn" onClick={setUrl}>Add</button>
        {type === "image" && (
          <label className="sb-btn">
            Upload
            <input type="file" accept="image/*" hidden onChange={upload} />
          </label>
        )}
      </div>
      {error && <div className="sb-error">{error}</div>}
      </div>
    );
  }

  if (type === "bookmark") {
    return (
      <div className="sb-media">
        <a className="sb-bookmark" href={url} target="_blank" rel="noreferrer">
          <div className="sb-bm-host">{hostOf(url)}</div>
          <div className="sb-bm-url">{url}</div>
        </a>
        <button className="sb-link" onClick={() => onChange({ url: "" })}>Replace</button>
      </div>
    );
  }

  const id = type === "video" ? ytId(url) : null;
  return (
    <div className="sb-media">
      {type === "image" && <img className="sb-img" src={url} alt={caption || ""} />}
      {type === "video" && id && (
        <iframe className="sb-video" src={`https://www.youtube.com/embed/${id}`} title="Video" allowFullScreen />
      )}
      {type === "video" && !id && <video className="sb-video" src={url} controls />}
      <div className="sb-caption-row">
        <input
          className="sb-caption"
          placeholder="Add a caption"
          value={caption || ""}
          onChange={(e) => onChange({ caption: e.target.value })}
        />
        <button className="sb-link" onClick={() => onChange({ url: "" })}>Replace</button>
      </div>
    </div>
  );
}
