export const uid = () =>
  typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

export const STATUSES = ["Not started", "In progress", "Done"];

export const BLOCK_TYPES = [
  { type: "text", label: "Text", hint: "Plain paragraph", group: "Basic" },
  { type: "h1", label: "Heading 1", hint: "Big section heading", group: "Basic" },
  { type: "h2", label: "Heading 2", hint: "Medium heading", group: "Basic" },
  { type: "h3", label: "Heading 3", hint: "Small heading", group: "Basic" },
  { type: "todo", label: "To-do list", hint: "Track tasks", group: "Basic" },
  { type: "bullet", label: "Bulleted list", hint: "Simple list", group: "Basic" },
  { type: "numbered", label: "Numbered list", hint: "Ordered list", group: "Basic" },
  { type: "toggle", label: "Toggle list", hint: "Hide and show content", group: "Basic" },
  { type: "quote", label: "Quote", hint: "Highlight a quote", group: "Basic" },
  { type: "callout", label: "Callout", hint: "Make text stand out", group: "Basic" },
  { type: "code", label: "Code", hint: "Code snippet with language", group: "Basic" },
  { type: "divider", label: "Divider", hint: "Visually divide blocks", group: "Basic" },

  { type: "table", label: "Table", hint: "Simple editable table", group: "Layout and media" },
  { type: "columns", label: "2 columns", hint: "Side by side text", group: "Layout and media" },
  { type: "image", label: "Image", hint: "Upload or paste a link", group: "Layout and media" },
  { type: "video", label: "Video", hint: "YouTube or video link", group: "Layout and media" },
  { type: "bookmark", label: "Web bookmark", hint: "Save a link as a card", group: "Layout and media" },
  { type: "toc", label: "Table of contents", hint: "Links to your headings", group: "Layout and media" },

  { type: "database", label: "Task database", hint: "Table and board views", group: "Student" },
  { type: "calendar", label: "Calendar", hint: "Month view with events", group: "Student" },
  { type: "journal", label: "Journal", hint: "Dated daily entries", group: "Student" },
];

export const TEXT_TYPES = [
  "text", "h1", "h2", "h3", "todo", "bullet", "numbered", "toggle", "quote", "callout", "code",
];

export const CONTINUES = ["todo", "bullet", "numbered"];

export const SHORTCUTS = {
  "# ": "h1",
  "## ": "h2",
  "### ": "h3",
  "- ": "bullet",
  "* ": "bullet",
  "1. ": "numbered",
  "[] ": "todo",
  "> ": "quote",
  "```": "code",
  "---": "divider",
};

export const makeBlock = (type, text = "") => {
  const base = { id: uid(), type, text };
  switch (type) {
    case "toggle": return { ...base, body: "", open: false };
    case "code": return { ...base, lang: "javascript" };
    case "table": return { ...base, rows: [["", "", ""], ["", "", ""], ["", "", ""]], header: true };
    case "image":
    case "video":
    case "bookmark": return { ...base, url: "", caption: "" };
    case "columns": return { ...base, cols: ["", ""] };
    case "calendar": return { ...base, events: [] };
    case "journal": return { ...base, entries: [] };
    case "database":
      return { ...base, view: "table", rows: [{ id: uid(), title: "", status: "Not started", date: "" }] };
    default: return base;
  }
};
