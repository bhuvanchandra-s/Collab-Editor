export const subjects = [
  { name: 'Data Structures', icon: '🌳' },
  { name: 'DBMS', icon: '🗄️' },
  { name: 'Operating Systems', icon: '⚙️' },
  { name: 'Projects', icon: '🚀' },
  { name: 'Unsorted', icon: '📥' },
]

export const initialNotes = [
  { id: 1, title: 'Trees and traversals', body: 'Inorder, preorder, postorder. BFS uses a queue, DFS uses a stack.', subject: 'Data Structures', starred: true },
  { id: 2, title: 'Process scheduling', body: 'FCFS, SJF, Round Robin, priority scheduling.', subject: 'Operating Systems', starred: true },
  { id: 3, title: 'Collaborative workspace plan', body: 'Sidebar, top bar tabs, blocks, live editor with Yjs.', subject: 'Projects', starred: true },
  { id: 4, title: 'Normalization', body: '1NF, 2NF, 3NF, BCNF.', subject: 'DBMS', starred: false },
]

export const initialTasks = [
  { id: 1, title: 'Solve 5 tree problems', due: '2026-12-01', status: 'todo' },
  { id: 2, title: 'Finish DBMS assignment', due: '2026-12-02', status: 'doing' },
  { id: 3, title: 'Review scheduling notes', due: '2026-12-03', status: 'todo' },
]

export const fmtDate = (d) =>
  new Date(d + 'T00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
