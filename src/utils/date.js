export const pad = (n) => String(n).padStart(2, "0");

export const localKey = (d = new Date()) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export const fmtDate = (key) =>
  new Date(key + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short" });

export const prettyDate = (key) =>
  new Date(key + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
