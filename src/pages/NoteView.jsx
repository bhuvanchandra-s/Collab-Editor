import { useRef } from 'react'
import PageHeader from '../components/PageHeader'

export default function NoteView({ page, updatePage }) {
  const bodyRef = useRef(null)
  if (!page) return null

  return (
    <div className="page">
      <PageHeader
        page={page}
        onChange={(patch) => updatePage(page.id, patch)}
        bodyRef={bodyRef}
      />
      <textarea
        ref={bodyRef}
        className="page-body"
        placeholder="Start writing..."
        value={page.body}
        onChange={(e) => updatePage(page.id, { body: e.target.value })}
      />
    </div>
  )
}