import { useState } from 'react'
import { fmtDate } from '../data'

const cols = [['todo', 'To do'], ['doing', 'In progress'], ['done', 'Done']]

export default function Space({
  notes, tasks, subjects, subjectFilter, setSubjectFilter,
  open, toggleStar, addNote, addTask, moveTask,
}) {
  const [view, setView] = useState('notes')
  const [query, setQuery] = useState('')
  const [asc, setAsc] = useState(true)
  const [title, setTitle] = useState('')
  const [due, setDue] = useState(new Date().toISOString().slice(0, 10))

  const shown = notes
    .filter((n) => !subjectFilter || n.subject === subjectFilter)
    .filter((n) => n.title.toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => (asc ? a.title.localeCompare(b.title) : b.title.localeCompare(a.title)))

  const submitTask = () => {
    if (!title.trim()) return
    addTask(title.trim(), due)
    setTitle('')
  }

  return (
    <div className="page">
      <div className="page-icon">🎓</div>
      <div className="page-title">Student Space</div>

      <div className="view-tabs">
        {[['notes', '📄 Notes'], ['board', '☑️ Task board'], ['calendar', '📅 Calendar']].map(([id, label]) => (
          <button
            key={id}
            className={'view-tab' + (view === id ? ' active' : '')}
            onClick={() => setView(id)}
          >
            {label}
          </button>
        ))}
      </div>

      {view === 'notes' && (
        <>
          <div className="toolbar">
            <input
              placeholder="Search" value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button onClick={() => setAsc((a) => !a)}>⇅ {asc ? 'A–Z' : 'Z–A'}</button>
            {subjectFilter && (
              <button onClick={() => setSubjectFilter(null)}>
                {subjects.find((s) => s.name === subjectFilter)?.icon} {subjectFilter} ×
              </button>
            )}
            <button className="btn-primary" onClick={() => addNote(subjectFilter || 'Unsorted')}>
              ＋ New note
            </button>
          </div>
          {shown.length === 0 && <div className="empty">No notes found.</div>}
          {shown.map((n) => (
            <div key={n.id} className="note-row" onClick={() => open('note-' + n.id)}>
              <span
                className="star"
                onClick={(e) => {
                  e.stopPropagation()
                  toggleStar(n.id)
                }}
              >
                {n.starred ? '⭐' : '☆'}
              </span>
              <span className="note-title">{n.icon ? n.icon + ' ' : ''}{n.title || 'Untitled'}</span>
              <span className="note-snippet">{n.body}</span>
              <span className="tag">{n.subject}</span>
            </div>
          ))}
        </>
      )}

      {view === 'board' && (
        <>
          <div className="toolbar">
            <input
              placeholder="New task..." value={title}
              onChange={(e) => setTitle(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && submitTask()}
            />
            <input type="date" value={due} onChange={(e) => setDue(e.target.value)} />
            <button className="btn-primary" onClick={submitTask}>Add</button>
          </div>
          <div className="board">
            {cols.map(([status, label], ci) => (
              <div key={status} className="column">
                <h4>{label}</h4>
                {tasks.filter((t) => t.status === status).map((t) => (
                  <div key={t.id} className="task">
                    <div>{t.title}</div>
                    <div className="due">{fmtDate(t.due)}</div>
                    <div className="task-actions">
                      {ci > 0 && <button onClick={() => moveTask(t.id, cols[ci - 1][0])}>←</button>}
                      {ci < 2 && <button onClick={() => moveTask(t.id, cols[ci + 1][0])}>→</button>}
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </>
      )}

      {view === 'calendar' && <Calendar tasks={tasks} />}
    </div>
  )
}

function Calendar({ tasks }) {
  const [cursor, setCursor] = useState(() => {
    const d = new Date()
    return new Date(d.getFullYear(), d.getMonth(), 1)
  })
  const y = cursor.getFullYear()
  const m = cursor.getMonth()
  const first = new Date(y, m, 1).getDay()
  const days = new Date(y, m + 1, 0).getDate()
  const cells = [...Array(first).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)]
  const key = (d) => `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
  const now = new Date()
  const isToday = (d) => d && now.getFullYear() === y && now.getMonth() === m && now.getDate() === d

  return (
    <>
      <div className="toolbar">
        <button onClick={() => setCursor(new Date(y, m - 1, 1))}>←</button>
        <strong style={{ minWidth: 140, textAlign: 'center' }}>
          {cursor.toLocaleString('default', { month: 'long', year: 'numeric' })}
        </strong>
        <button onClick={() => setCursor(new Date(y, m + 1, 1))}>→</button>
      </div>
      <div className="cal-grid">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
          <div key={d} className="cal-head">{d}</div>
        ))}
        {cells.map((d, i) => (
          <div key={i} className={'cal-cell' + (isToday(d) ? ' today' : '')}>
            {d && <span className="cal-day">{d}</span>}
            {d && tasks.filter((t) => t.due === key(d)).map((t) => (
              <div key={t.id} className="cal-event">{t.title}</div>
            ))}
          </div>
        ))}
      </div>
    </>
  )
}
