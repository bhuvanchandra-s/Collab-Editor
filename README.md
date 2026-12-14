# Collab Editor (Student Workspace)

Notion-style student workspace. React + Vite + React Router, saved in MySQL through an Express API.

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
Node + Express 5 + MySQL 8. The React app loads from it and saves to it.

1. Install MySQL Community Server 8 (set a root password, keep port 3306) and make sure the service is running.
2. Then:

        cd server
        copy .env.example .env      (Windows)   /   cp .env.example .env   (Mac/Linux)
        # edit .env: put your MySQL password in DATABASE_URL
        npm install
        npm run migrate             # creates the "collab" database and tables
        npm run dev                 # http://localhost:4000/api/health
        npm test                    # uses its own "collab_test" database (auto-created)

API: `GET /api/health`, `GET /api/state`, `/api/pages`, `/api/tasks`, `/api/activity/bump`, `POST /api/import` (empty database only).
No login yet, so keep it local.

## Run both
Terminal 1 (API):  `cd server` then `npm run dev`
Terminal 2 (app):  `npm run dev` in the project root, then open the address it prints.

## How saving works
- First load with an empty database: your old browser data (or the sample workspace if there is none) is imported into MySQL once. The old browser copy is left untouched as a backup.
- Edits are saved about half a second after you stop typing. The top bar shows Saved / Saving / Offline, retrying.
- If the server is down, edits are kept and retried until it comes back; closing the tab with unsaved edits asks first.
- To import browser data again, empty the database and delete the `student-planner-imported-v1` key in the browser's localStorage.


## Structure
- `src/theme.css`, `src/layout.css`: Notion-style colours and layout (mobile: sidebar slides over)
- `src/data.js`: seed data and templates; `src/api.js`: API client; `src/sync.js`: save queue with retry
- `src/utils/date.js`: shared date helpers
- `src/App.jsx`: state and routing
- `src/components`: Sidebar, TopBar, PageHeader, IconPicker, DefaultIcon
- `src/components/editor`: `blocks.js` (block model), `BlockEditor.jsx`, `special/` (one file per table, media, columns, TOC, calendar, journal, database block)
- `src/pages`: Home, Space, NoteView

## Known limits (planned)
- Images uploaded from disk are stored inline in the page (1.5 MB cap each), which makes saves heavy; prefer image links
- No undo/redo across blocks, no inline bold/italic/links yet

## Next
JWT login with per-user pages, then real-time collaboration (WebSockets + Yjs), sharing, version history.
