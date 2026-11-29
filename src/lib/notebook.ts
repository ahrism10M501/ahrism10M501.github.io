// .ipynb → HTML (빌드 때). 셀 순서 그대로, 출력은 이미지·HTML·텍스트 순으로 고른다.
import { highlight, renderMarkdown } from "./markdown";

export interface NbCell {
  kind: "markdown" | "code" | "raw";
  html: string;
  prompt?: string; // "In [3]:"
  outputs: string[];
}

const joinSrc = (s: unknown) => (Array.isArray(s) ? s.join("") : String(s ?? ""));
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
const stripAnsi = (s: string) => s.replace(/\x1b\[[0-9;]*m/g, "");

function renderOutput(o: any): string {
  if (o.output_type === "stream") {
    return `<pre class="nb-stream${o.name === "stderr" ? " is-stderr" : ""}">${esc(stripAnsi(joinSrc(o.text)))}</pre>`;
  }
  if (o.output_type === "error") {
    return `<pre class="nb-error">${esc(stripAnsi((o.traceback ?? []).join("\n")))}</pre>`;
  }
  const d = o.data ?? {};
  if (d["image/png"]) return `<img class="nb-image" alt="" loading="lazy" src="data:image/png;base64,${joinSrc(d["image/png"]).trim()}">`;
  if (d["image/jpeg"]) return `<img class="nb-image" alt="" loading="lazy" src="data:image/jpeg;base64,${joinSrc(d["image/jpeg"]).trim()}">`;
  if (d["image/svg+xml"]) return `<div class="nb-svg">${joinSrc(d["image/svg+xml"])}</div>`;
  if (d["text/html"]) return `<div class="nb-html">${joinSrc(d["text/html"])}</div>`;
  if (d["text/plain"]) return `<pre class="nb-text">${esc(joinSrc(d["text/plain"]))}</pre>`;
  return "";
}

export async function renderNotebook(cells: any[], lang = "python"): Promise<NbCell[]> {
  const out: NbCell[] = [];
  for (const c of cells) {
    const src = joinSrc(c.source);
    if (c.cell_type === "markdown") {
      out.push({ kind: "markdown", html: await renderMarkdown(src), outputs: [] });
    } else if (c.cell_type === "code") {
      out.push({
        kind: "code",
        html: await highlight(src, lang),
        prompt: `In [${c.execution_count ?? " "}]:`,
        outputs: (c.outputs ?? []).map(renderOutput).filter(Boolean),
      });
    } else {
      out.push({ kind: "raw", html: `<pre>${esc(src)}</pre>`, outputs: [] });
    }
  }
  return out;
}

/** 터미널 grep/cat 용 평문 */
export function notebookText(cells: any[]): string {
  return cells
    .map((c) => (c.cell_type === "code" ? "```python\n" + joinSrc(c.source) + "\n```" : joinSrc(c.source)))
    .join("\n\n");
}
