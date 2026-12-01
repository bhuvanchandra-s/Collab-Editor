import { fmtDate } from '../data'

export default function Home({ notes, tasks, subjects, open, openSubject }) {
  const upcoming = tasks
    .filter((t) => t.status !== 'done')
    .sort((a, b) => a.due.localeCompare(b.due))

  return (
    <div className="page">
      <div className="page-icon">🏠</div>
      <div className="page-title">Home</div>

      <div className="section-title">Upcoming</div>
      <div className="card-row">
        {upcoming.map((t) => (
          <div key={t.id} className="card" onClick={() => open('space')}>
            <span>{t.title}</span>
            <span className="meta">{fmtDate(t.due)}</span>
          </div>
        ))}
      </div>

      <div className="section-title">Subjects</div>
      <div className="card-row">
        {subjects.map((s) => (
          <div key={s.name} className="card" onClick={() => openSubject(s.name)}>
            <span>{s.icon}</span>
            <span>{s.name}</span>
          </div>
        ))}
      </div>

      <div className="section-title">Starred</div>
      <div className="card-row">
        {notes.filter((n) => n.starred).map((n) => (
          <div key={n.id} className="card" onClick={() => open('note-' + n.id)}>
            <span>⭐</span>
            <span>{n.title || 'Untitled'}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
