export const SUBJECTS = ["Data Structures", "DBMS", "Operating Systems", "Projects"];
export const ACCENTS = ["#F3E3B3", "#E3EBD8", "#F4DCCB", "#E9DFEA", "#EFE6D2"];
export const TINTS = ["#FBF5DD", "#F0F4E8", "#FBEEE3", "#F5EEF6", "#F7F2E7"];
export const DOTS = ["#C9A227", "#7F9A5C", "#C2765A", "#8B6F8E", "#A39A82"];
export const ICONS = { "Data Structures": "🌳", DBMS: "🗄️", "Operating Systems": "⚙️", Projects: "🚀", Unsorted: "📥" };

export const TEMPLATES = [
  { name: "Blank", body: "" },
  { name: "Lecture notes", body: "Topic:\nDate:\n\nKey points\n- \n\nQuestions to revisit\n- " },
  { name: "Assignment", body: "Due:\nMarks:\n\nRequirements\n- \n\nProgress\n- " },
  { name: "Exam revision", body: "Exam date:\n\nTopics to cover\n- \n\nFormulas and definitions\n- \n\nPast mistakes\n- " },
  { name: "Project plan", body: "Goal:\n\nMilestones\n- \n\nBlockers\n- " },
];

export const isoDate = (offset = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d.toISOString().slice(0, 10);
};

const now = Date.now();
export const SEED_NOTES = [
  { id: "n1", title: "Trees and traversals", subject: "Data Structures", starred: true, updated: now, body: "Inorder, preorder, postorder.\nBFS uses a queue, DFS uses a stack." },
  { id: "n2", title: "Normalization", subject: "DBMS", starred: false, updated: now - 1000, body: "1NF, 2NF, 3NF, BCNF.\nRemove partial and transitive dependencies." },
  { id: "n3", title: "Process scheduling", subject: "Operating Systems", starred: true, updated: now - 2000, body: "FCFS, SJF, Round Robin.\nCompare waiting time for each." },
  { id: "n4", title: "Collaborative workspace plan", subject: "Projects", starred: true, updated: now - 3000, body: "Week 1: notes CRUD, login, editor.\nWeek 2: live sync with Yjs." },
];
export const SEED_TASKS = [
  { id: "t1", title: "Finish DBMS assignment", subject: "DBMS", due: isoDate(1), status: "todo" },
  { id: "t2", title: "Solve 5 tree problems", subject: "Data Structures", due: isoDate(0), status: "doing" },
  { id: "t3", title: "Review scheduling notes", subject: "Operating Systems", due: isoDate(2), status: "review" },
  { id: "t4", title: "Revise scheduling algorithms", subject: "Operating Systems", due: isoDate(4), status: "done" },
];