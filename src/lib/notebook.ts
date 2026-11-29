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

// 노트북 그림 출력은 base64 그대로 페이지에 넣으면 페이지가 MB 단위로 커진다.
// 빌드 때 /nb/<노트북 id>/<셀>-<출력>.<확장자> 파일로 따로 쓰고 (src/pages/nb/[...file].ts) 주소만 넣는다.
const IMAGE_MIME: [string, string][] = [["image/png", "png"], ["image/jpeg", "jpg"]];

export interface NbImage { path: string; mime: string; base64: string }

/** 노트북 한 권의 그림 출력 목록 (주소 → 내용) */
export function notebookImages(id: string, cells: any[]): NbImage[] {
  const out: NbImage[] = [];
  cells.forEach((c, ci) => (c.outputs ?? []).forEach((o: any, oi: number) => {
    const hit = IMAGE_MIME.find(([m]) => o.data?.[m]);
    if (hit) out.push({ path: `${id}/${ci}-${oi}.${hit[1]}`, mime: hit[0], base64: joinSrc(o.data[hit[0]]).trim() });
  }));
  return out;
}

function renderOutput(o: any, src?: string): string {
  if (o.output_type === "stream") {
    return `<pre class="nb-stream${o.name === "stderr" ? " is-stderr" : ""}">${esc(stripAnsi(joinSrc(o.text)))}</pre>`;
  }
  if (o.output_type === "error") {
    return `<pre class="nb-error">${esc(stripAnsi((o.traceback ?? []).join("\n")))}</pre>`;
  }
  const d = o.data ?? {};
  const img = IMAGE_MIME.find(([m]) => d[m]);
  if (img) {
    const url = src ?? `data:${img[0]};base64,${joinSrc(d[img[0]]).trim()}`;
    return `<img class="nb-image" alt="" loading="lazy" decoding="async"${imageSize(d[img[0]], img[0])} src="${url}">`;
  }
  if (d["image/svg+xml"]) return `<div class="nb-svg">${joinSrc(d["image/svg+xml"])}</div>`;
  if (d["text/html"]) return `<div class="nb-html">${joinSrc(d["text/html"])}</div>`;
  if (d["text/plain"]) return `<pre class="nb-text">${esc(joinSrc(d["text/plain"]))}</pre>`;
  return "";
}

/** PNG·JPEG 머리에서 가로·세로를 읽어 width/height 속성으로 (늦게 와도 글이 밀리지 않게) */
function imageSize(b64: unknown, mime: string): string {
  try {
    const buf = Buffer.from(joinSrc(b64).trim(), "base64");
    if (mime === "image/png" && buf.length > 24) return ` width="${buf.readUInt32BE(16)}" height="${buf.readUInt32BE(20)}"`;
    if (mime === "image/jpeg") {
      for (let i = 2; i + 9 < buf.length; ) {
        if (buf[i] !== 0xff) break;
        const marker = buf[i + 1];
        if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
          return ` width="${buf.readUInt16BE(i + 7)}" height="${buf.readUInt16BE(i + 5)}"`;
        }
        i += 2 + buf.readUInt16BE(i + 2);
      }
    }
  } catch {}
  return "";
}

/** id 를 주면 그림 출력을 /nb/<id>/… 파일 주소로 건다 */
export async function renderNotebook(cells: any[], lang = "python", id?: string): Promise<NbCell[]> {
  const out: NbCell[] = [];
  for (const [ci, c] of cells.entries()) {
    const src = joinSrc(c.source);
    if (c.cell_type === "markdown") {
      out.push({ kind: "markdown", html: await renderMarkdown(src), outputs: [] });
    } else if (c.cell_type === "code") {
      out.push({
        kind: "code",
        html: await highlight(src, lang),
        prompt: `In [${c.execution_count ?? " "}]:`,
        outputs: (c.outputs ?? []).map((o: any, oi: number) => {
          const ext = IMAGE_MIME.find(([m]) => o.data?.[m])?.[1];
          return renderOutput(o, id && ext ? `/nb/${id}/${ci}-${oi}.${ext}` : undefined);
        }).filter(Boolean),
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
