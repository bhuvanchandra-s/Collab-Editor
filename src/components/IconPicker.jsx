const EMOJIS = ["📘","📝","📚","💡","🎯","⭐","🔥","✅","🧠","💻","📊","🗂️","🧪","📌","🚀","🎓"];

export default function IconPicker({ onPick, onClose }) {
  return (
    <div className="icon-picker" onClick={(e) => e.stopPropagation()}>
      <div className="icon-grid">
        {EMOJIS.map((e) => (
          <button key={e} onClick={() => { onPick(e); onClose(); }}>{e}</button>
        ))}
      </div>
      <button className="icon-remove" onClick={() => { onPick(null); onClose(); }}>
        Remove
      </button>
    </div>
  );
}