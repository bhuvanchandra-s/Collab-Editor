import { useEffect, useRef } from "react";

const EMOJIS = [
  "🎓","📚","📖","📝","✏️","📅","📌","🎯","💻","⌨️","🧠","🔬",
  "🧪","📐","🧮","📊","📈","💡","🚀","🏀","🏎️","🎵","🎧","🎨",
  "🌱","🔥","⭐","✅","🗂️","🗒️","🏠","🌍","☕","🍎","💬","🔒",
];

export default function IconPicker({ onPick, onRemove, onClose }) {
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) onClose();
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [onClose]);

  return (
    <div className="icon-picker" ref={ref}>
      <div className="icon-picker-head">
        <span>Icon</span>
        <button className="link-btn" onClick={onRemove}>Remove</button>
      </div>
      <div className="icon-grid">
        {EMOJIS.map((e) => (
          <button key={e} className="icon-cell" onClick={() => onPick(e)}>
            {e}
          </button>
        ))}
      </div>
    </div>
  );
}
