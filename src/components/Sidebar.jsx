import { useState } from 'react'
import DefaultIcon from './DefaultIcon'
import IconPicker from './IconPicker'

export default function Sidebar({
  notes, subjects, active, subjectFilter,
  open, openSubject, addNote, updateNote,
}) {
  const [query, setQuery] = useState('')
  const [pickerFor, setPickerFor] = useState(null)

  const renderNote = (n, section) => {
    const key = section + '-' + n.id
    return (
      <div
        key={key}
        className={'sidebar-item' + (active === 'note-' + n.id ? ' active' : '')}
        onClick={() => open('note-' + n.id)}
      >
        <span
          className="icon"
          onClick={(e) => {
            e.stopPropagation()
            setPickerFor(key)
          }}
        >
          {n.icon ? n.icon : <DefaultIcon />}
        </span>
        <span className="item-title">{n.title || 'Untitled'}</span>
        {pickerFor === key && (
          <IconPicker
            onPick={(i) => updateNote(n.id, { icon: i })}
            onClose={() => setPickerFor(null)}
          />
        )}
      </div>
    )
  }

  return (
    <aside className="sidebar">
      <div className="ws-header">🎓 Bhuvan's Workspace</div>
      <input
        className="search-input"
        placeholder="Search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />

      <div className={'sidebar-item' + (active === 'home' ? ' active' : '')} onClick={() => open('home')}>
        <span className="icon">🏠</span>
        <span className="item-title">Home</span>
      </div>
      <div className={'sidebar-item' + (active === 'space' && !subjectFilter ? ' active' : '')} onClick={() => open('space')}>
        <span className="icon">🎓</span>
        <span className="item-title">Student Space</span>
      </div>

      <div className="section-label">Subjects</div>
      {subjects.map((s) => (
        <div
          key={s.name}
          className={'sidebar-item' + (active === 'space' && subjectFilter === s.name ? ' active' : '')}
          onClick={() => openSubject(s.name)}
        >
          <span className="icon">{s.icon}</span>
          <span className="item-title">{s.name}</span>
        </div>
      ))}

      <div className="section-label">Starred</div>
      {notes.filter((n) => n.starred).map((n) => renderNote(n, 'starred'))}

      <div className="section-label">Pages</div>
      {notes
        .filter((n) => (n.title || 'Untitled').toLowerCase().includes(query.toLowerCase()))
        .map((n) => renderNote(n, 'pages'))}

      <div className="spacer" />
      <button className="new-page" onClick={() => addNote('Unsorted')}>＋ New page</button>
    </aside>
  )
}