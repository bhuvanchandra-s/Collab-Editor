# Collab Editor (Student Workspace)

Notion-style student workspace. React + Vite + React Router. Data is saved in the browser (localStorage) for now.

## Run
    npm install
    npm run dev

## Routes
- `/` home, `/pages`, `/tasks`, `/calendar`, `/progress`, `/templates`
- `/page/:id` opens a page directly (refresh keeps your place; open tabs are remembered)

## Page features
- Blocks (type "/"): text, headings, to-do, bullets, numbered, toggle, quote, callout, code (language picker), divider, table, 2 columns, image, video, bookmark, table of contents, task database (table + board), calendar, journal
- Markdown shortcuts: "# ", "## ", "### ", "- ", "1. ", "[] ", "> ", "```", "---"
- Enter splits a block at the caret; hover a block for "+" (add below) and the drag handle (reorder; click for Delete / Duplicate / Move)
- Page: icon, cover, properties (status, subject, due date), font, small text, full width, favorite, sub-pages, duplicate, export Markdown, comments
- Page due dates show up on Home ("Today's Tasks") and in the Calendar
- Ctrl+K focuses search; the top bar shows Saved / Saving / Storage full

## Backend (server/)
Node + Express 5 + MySQL 8. The frontend does not call it yet (still localStorage).

1. Install MySQL Community Server 8 (set a root password, keep port 3306) and make sure the service is running.
2. Then:

        cd server
        copy .env.example .env      (Windows)   /   cp .env.example .env   (Mac/Linux)
        # edit .env: put your MySQL password in DATABASE_URL
        npm install
        npm run migrate             # creates the "collab" database and tables
        npm run dev                 # http://localhost:4000/api/health
        npm test                    # uses its own "collab_test" database (auto-created)

API: `GET /api/health`, `GET /api/state`, `/api/pages`, `/api/tasks`, `/api/activity/bump`.
No login yet, so keep it local.

## Structure
- `src/theme.css`, `src/layout.css`: Notion-style colours and layout (mobile: sidebar slides over)
- `src/data.js`: seed data, templates, save/load (debounced save lives in `App.jsx`)
- `src/utils/date.js`: shared date helpers
- `src/App.jsx`: state and routing
- `src/components`: Sidebar, TopBar, PageHeader, IconPicker, DefaultIcon
- `src/components/editor`: `blocks.js` (block model), `BlockEditor.jsx`, `special/` (one file per table, media, columns, TOC, calendar, journal, database block)
- `src/pages`: Home, Space, NoteView

## Known limits (planned)
- Images uploaded from disk are stored as base64 in localStorage (1.5 MB cap each); use links until the backend exists
- No undo/redo across blocks, no inline bold/italic/links yet

## Next
Connect the frontend to the API, JWT login with per-user pages, then real-time collaboration (WebSockets + Yjs), sharing, version history.
