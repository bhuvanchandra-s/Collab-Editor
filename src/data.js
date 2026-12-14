import { uid, makeBlock } from "./components/editor/blocks";
import { localKey } from "./utils/date";

export { localKey, fmtDate } from "./utils/date";

const KEY = "student-planner-v1";

export const USER = { name: "Bhuvana", initial: "B", role: "Student" };

export const COVERS = [
  { id: "sand", css: "linear-gradient(120deg,#efe3c8,#e6d3ae)" },
  { id: "clay", css: "linear-gradient(120deg,#e8d2bd,#cfa782)" },
  { id: "moss", css: "linear-gradient(120deg,#dde4c9,#b9c79f)" },
  { id: "sky", css: "linear-gradient(120deg,#dce6ec,#b6cad8)" },
  { id: "dusk", css: "linear-gradient(120deg,#e6d9e4,#cdb4c9)" },
  { id: "ink", css: "linear-gradient(120deg,#4d4539,#2b2620)" },
];

const b = (type, text = "", extra = {}) => ({ ...makeBlock(type, text), ...extra });

export const TEMPLATES = [
  {
    name: "Study plan",
    icon: "📅",
    blocks: [
      b("h2", "This week"),
      b("todo", "Revise lecture notes"),
      b("todo", "Finish assignment"),
      b("todo", "Solve 5 practice problems"),
      b("divider"),
      b("h3", "Schedule"),
      b("calendar"),
    ],
  },
  {
    name: "Lecture notes",
    icon: "📝",
    blocks: [
      b("toc"),
      b("h2", "Topic"),
      b("text", ""),
      b("h3", "Key points"),
      b("bullet", ""),
      b("toggle", "Questions to ask"),
      b("callout", "Summary in one line"),
    ],
  },
  {
    name: "DSA tracker",
    icon: "💻",
    blocks: [
      b("h2", "Problems"),
      b("database"),
      b("h3", "Template"),
      b("code", "// write your solution here", { lang: "cpp" }),
    ],
  },
  {
    name: "Daily journal",
    icon: "📖",
    blocks: [b("h2", "Journal"), b("journal")],
  },
];

const DEFAULT_PROPS = { status: "Not started", tag: "", due: "" };

export const normalizePage = (p) => ({
  parentId: null,
  favorite: false,
  cover: null,
  font: "default",
  small: false,
  full: false,
  comments: [],
  ...p,
  props: { ...DEFAULT_PROPS, ...(p.props || {}) },
});

export const newPage = (template, parentId = null) =>
  normalizePage({
    id: uid(),
    parentId,
    title: template ? template.name : "",
    icon: template ? template.icon : null,
    blocks: template ? template.blocks.map((x) => ({ ...x, id: uid() })) : [b("text", "")],
    updatedAt: Date.now(),
  });

const seed = () => ({
  pages: [
    normalizePage({
      id: "p1",
      title: "My Student Workspace",
      icon: "🎓",
      blocks: [
        b("h2", "Welcome"),
        b("text", "Type / to add headings, to-dos, tables, calendars and more."),
        b("todo", "Set up my weekly plan"),
      ],
      updatedAt: Date.now(),
    }),
    normalizePage({
      id: "p2",
      title: "Data Structures & Algorithms",
      icon: "💻",
      blocks: [
        b("h2", "Practice log"),
        b("todo", "Arrays and hashing"),
        b("code", "int main() {\n  return 0;\n}", { lang: "cpp" }),
      ],
      updatedAt: Date.now(),
    }),
  ],
  tasks: [
    { id: "t1", title: "Practice DSA problems", subject: "DSA", due: localKey(), done: false },
  ],
  activity: {},
});

// Browser data from before the backend existed (or the sample workspace if there is none). Used for the one-time import.
export function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const s = JSON.parse(raw);
      if (Array.isArray(s.pages) && Array.isArray(s.tasks) && s.activity) {
        return { ...s, pages: s.pages.map(normalizePage) };
      }
    }
  } catch {
    /* ignore */
  }
  return seed();
}

// Set once the workspace lives in MySQL, so an emptied database is not re-filled from old browser data.
const IMPORTED_KEY = "student-planner-imported-v1";
export const wasImported = () => localStorage.getItem(IMPORTED_KEY) === "1";
export const markImported = () => localStorage.setItem(IMPORTED_KEY, "1");

const TABS_KEY = "student-planner-tabs-v1";

export function loadTabs() {
  try {
    const t = JSON.parse(localStorage.getItem(TABS_KEY));
    return Array.isArray(t) ? t : [];
  } catch {
    return [];
  }
}

export function saveTabs(tabs) {
  try {
    localStorage.setItem(TABS_KEY, JSON.stringify(tabs));
  } catch {
    /* ignore */
  }
}
