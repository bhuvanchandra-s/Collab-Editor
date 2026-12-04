# Student Planner (Collab-Editor)

Notion-style student workspace. React + Vite. Data is saved in the browser (localStorage) for now.

## Run
    npm install
    npm run dev

## Page features
- Blocks (type "/"): text, headings, to-do, bullets, numbered, toggle, quote, callout, code (language picker), divider, table, 2 columns, image, video, bookmark, table of contents, task database (table + board), calendar, journal
- Markdown shortcuts: "# ", "## ", "### ", "- ", "1. ", "[] ", "> ", "```", "---"
- Hover a block: "+" adds a block below, the drag handle reorders, click it for Delete / Duplicate / Move
- Page: icon, cover, properties (status, subject, due date), font, small text, full width, favorite, sub-pages, duplicate, export Markdown, comments

## Structure
- src/theme.css, src/layout.css: colours and styles
- src/data.js: seed data, templates, save/load
- src/App.jsx: state and routing
- src/components: Sidebar, TopBar, PageHeader, IconPicker, DefaultIcon
- src/components/editor: blocks.js, BlockEditor.jsx, SpecialBlocks.jsx
- src/pages: Home, Space, NoteView

## Next
Backend/CRUD server, then real-time collaboration (WebSockets + CRDT), sharing, version history.
