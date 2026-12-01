import { useState, useEffect } from 'react'
import './theme.css'
import './layout.css'
import { subjects, initialNotes, initialTasks } from './data'
import Sidebar from './components/Sidebar'
import TopBar from './components/TopBar'
import Home from './pages/Home'
import Space from './pages/Space'
import NoteView from './pages/NoteView'

export default function App() {
  const [notes, setNotes] = useState(initialNotes.map((n) => ({ ...n, icon: null })))
  const [tasks, setTasks] = useState(initialTasks)
  const [tabs, setTabs] = useState(['home', 'space'])
  const [active, setActive] = useState('space')
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [subjectFilter, setSubjectFilter] = useState(null)

  const open = (id) => {
    setTabs((t) => (t.includes(id) ? t : [...t, id]))
    setActive(id)
  }

  const close = (id) => {
    setTabs((t) => {
      const next = t.filter((x) => x !== id)
      return next.length ? next : ['space']
    })
    setActive((a) => {
      if (a !== id) return a
      const rest = tabs.filter((x) => x !== id)
      return rest.length ? rest[rest.length - 1] : 'space'
    })
  }

  const addNote = (subject = 'Unsorted') => {
    const note = { id: Date.now(), title: '', body: '', subject, starred: false, icon: null }
    setNotes((n) => [note, ...n])
    open('note-' + note.id)
  }

  const updateNote = (id, patch) =>
    setNotes((n) => n.map((x) => (x.id === id ? { ...x, ...patch } : x)))

  const toggleStar = (id) =>
    setNotes((n) => n.map((x) => (x.id === id ? { ...x, starred: !x.starred } : x)))

  const addTask = (title, due) =>
    setTasks((t) => [...t, { id: Date.now(), title, due, status: 'todo' }])

  const moveTask = (id, status) =>
    setTasks((t) => t.map((x) => (x.id === id ? { ...x, status } : x)))

  const openSubject = (name) => {
    setSubjectFilter(name)
    open('space')
  }

  const titleOf = (id) => {
    if (id === 'home') return '🏠 Home'
    if (id === 'space') return '🎓 Student Space'
    const n = notes.find((x) => 'note-' + x.id === id)
    return n ? (n.icon ? n.icon + ' ' : '') + (n.title || 'Untitled') : 'Untitled'
  }

  useEffect(() => {
    const onKey = (e) => {
      if (e.altKey && e.key.toLowerCase() === 'n') {
        e.preventDefault()
        addNote('Unsorted')
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const activeNote = notes.find((n) => 'note-' + n.id === active)

  return (
    <div className="app">
      {sidebarOpen && (
        <Sidebar
          notes={notes}
          subjects={subjects}
          active={active}
          subjectFilter={subjectFilter}
          open={open}
          openSubject={openSubject}
          addNote={addNote}
          updateNote={updateNote}
        />
      )}
      <main className="main">
        <TopBar
          tabs={tabs}
          active={active}
          setActive={setActive}
          close={close}
          titleOf={titleOf}
          toggleSidebar={() => setSidebarOpen((s) => !s)}
          onNew={() => addNote('Unsorted')}
        />
        <div className="content">
          {active === 'home' && (
            <Home notes={notes} tasks={tasks} subjects={subjects} open={open} openSubject={openSubject} />
          )}
          {active === 'space' && (
            <Space
              notes={notes} tasks={tasks} subjects={subjects}
              subjectFilter={subjectFilter} setSubjectFilter={setSubjectFilter}
              open={open} toggleStar={toggleStar}
              addNote={addNote} addTask={addTask} moveTask={moveTask}
            />
          )}
          {activeNote && <NoteView page={activeNote} updatePage={updateNote} />}
        </div>
      </main>
    </div>
  )
}