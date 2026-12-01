export default function TopBar({ tabs, active, setActive, close, titleOf, toggleSidebar, onNew }) {
  return (
    <div className="topbar">
      <button className="icon-btn" onClick={toggleSidebar} title="Toggle sidebar">☰</button>
      {tabs.map((id) => (
        <div
          key={id}
          className={'tab' + (id === active ? ' active' : '')}
          onClick={() => setActive(id)}
        >
          <span className="truncate">{titleOf(id)}</span>
          <span
            className="tab-x"
            onClick={(e) => {
              e.stopPropagation()
              close(id)
            }}
          >
            ×
          </span>
        </div>
      ))}
      <button className="icon-btn" onClick={onNew} title="New page">＋</button>
    </div>
  )
}
