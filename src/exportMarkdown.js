export function pageToMarkdown(page) {
  const out = [`# ${page.title || "Untitled"}`, ""];
  const p = page.props || {};
  const meta = [];
  if (p.status) meta.push(`Status: ${p.status}`);
  if (p.tag) meta.push(`Subject: ${p.tag}`);
  if (p.due) meta.push(`Due: ${p.due}`);
  if (meta.length) out.push(meta.join(" | "), "");

  let n = 0;
  for (const b of page.blocks) {
    n = b.type === "numbered" ? n + 1 : 0;
    switch (b.type) {
      case "h1": out.push(`# ${b.text}`); break;
      case "h2": out.push(`## ${b.text}`); break;
      case "h3": out.push(`### ${b.text}`); break;
      case "todo": out.push(`- [${b.checked ? "x" : " "}] ${b.text}`); break;
      case "bullet": out.push(`- ${b.text}`); break;
      case "numbered": out.push(`${n}. ${b.text}`); break;
      case "quote": out.push(`> ${b.text}`); break;
      case "callout": out.push(`> 💡 ${b.text}`); break;
      case "divider": out.push("---"); break;
      case "code": out.push("```" + (b.lang || ""), b.text, "```"); break;
      case "toggle": out.push(`<details><summary>${b.text}</summary>`, "", b.body || "", "", "</details>"); break;
      case "table": {
        const rows = b.rows || [];
        if (rows.length) {
          out.push("| " + rows[0].join(" | ") + " |");
          out.push("| " + rows[0].map(() => "---").join(" | ") + " |");
          rows.slice(1).forEach((r) => out.push("| " + r.join(" | ") + " |"));
        }
        break;
      }
      case "image": out.push(b.url && !b.url.startsWith("data:") ? `![${b.caption || ""}](${b.url})` : "(image)"); break;
      case "video":
      case "bookmark": out.push(b.url ? `[${b.url}](${b.url})` : ""); break;
      case "columns": out.push((b.cols || []).join("\n\n")); break;
      case "toc": out.push("[TOC]"); break;
      case "calendar": (b.events || []).forEach((e) => out.push(`- ${e.date}: ${e.text}`)); break;
      case "journal": (b.entries || []).forEach((e) => out.push(`### ${e.date}`, "", e.text)); break;
      case "database": {
        out.push("| Name | Status | Date |", "| --- | --- | --- |");
        (b.rows || []).forEach((r) => out.push(`| ${r.title} | ${r.status} | ${r.date} |`));
        break;
      }
      default: out.push(b.text || "");
    }
    out.push("");
  }
  return out.join("\n");
}

export function downloadText(filename, text) {
  const blob = new Blob([text], { type: "text/markdown" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
}
