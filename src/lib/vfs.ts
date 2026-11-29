// 가상 파일 시스템: src/content/ 의 실제 파일 트리를 홈 폴더(~)로 보여준다.
// 탐색기, 데스크톱 아이콘, (나중에) Files 창과 터미널이 모두 이 트리 하나를 본다.
import { getCollection } from "astro:content";

export type FileKind = "md" | "ipynb" | "twinkle" | "pdf" | "image" | "code" | "url";

export interface VFile {
  type: "file";
  name: string;
  path: string; // "~/posts/2026/2026-03-24-nn1.md"
  kind: FileKind;
  url: string; // 이 파일의 정적 주소. 창을 열 때 주소 표시줄에도 쓴다.
  title?: string;
  id?: string; // 콘텐츠 id (배경 그래프 노드와 연결)
  ref?: { collection: "posts" | "notebooks" | "twinkle" | "projects" | "cv"; id: string };
}

export interface VDir {
  type: "dir";
  name: string;
  path: string;
  url: string; // 폴더 창 주소. "~" -> /home/, "~/posts/2026" -> /posts/2026/
  children: VNode[];
}

export type VNode = VFile | VDir;

const CONTENT_ROOT = "src/content/";

// "src/content/posts/2026/2026-03-24-nn1.md" -> ["posts", "2026", "2026-03-24-nn1.md"]
function segments(filePath: string | undefined, fallback: string[]): string[] {
  if (!filePath) return fallback;
  const norm = filePath.replaceAll("\\", "/");
  const i = norm.indexOf(CONTENT_ROOT);
  return i >= 0 ? norm.slice(i + CONTENT_ROOT.length).split("/") : fallback;
}

function insert(root: VDir, segs: string[], file: Omit<VFile, "type" | "name" | "path">) {
  let dir = root;
  for (const seg of segs.slice(0, -1)) {
    let next = dir.children.find((c): c is VDir => c.type === "dir" && c.name === seg);
    if (!next) {
      next = { type: "dir", name: seg, path: `${dir.path}/${seg}`, url: "", children: [] };
      dir.children.push(next);
    }
    dir = next;
  }
  const name = segs[segs.length - 1];
  dir.children.push({ type: "file", name, path: `${dir.path}/${name}`, ...file });
}

function sortTree(dir: VDir) {
  // 폴더 먼저, 그다음 이름순. 연도 폴더는 최신이 위로.
  dir.children.sort((a, b) => {
    if (a.type !== b.type) return a.type === "dir" ? -1 : 1;
    const years = /^\d{4}$/.test(a.name) && /^\d{4}$/.test(b.name);
    return years ? b.name.localeCompare(a.name) : a.name.localeCompare(b.name);
  });
  for (const c of dir.children) if (c.type === "dir") sortTree(c);
}

let cached: Promise<VDir> | undefined;

export function getVfs(): Promise<VDir> {
  cached ??= build();
  return cached;
}

async function build(): Promise<VDir> {
  const root: VDir = { type: "dir", name: "~", path: "~", url: "/home/", children: [] };
  for (const name of ["posts", "twinkle", "projects", "cv"]) {
    root.children.push({ type: "dir", name, path: `~/${name}`, url: "", children: [] });
  }

  const posts = (await getCollection("posts")).filter((e) => !e.data.draft);
  for (const e of posts) {
    insert(root, segments(e.filePath, ["posts", `${e.id}.md`]), {
      kind: "md", url: `/posts/${e.id}/`, title: e.data.title, id: `posts/${e.id}`,
      ref: { collection: "posts", id: e.id },
    });
  }
  const notebooks = (await getCollection("notebooks")).filter((e) => !e.data.draft);
  for (const e of notebooks) {
    insert(root, segments(e.filePath, ["posts", `${e.id}.ipynb`]), {
      kind: "ipynb", url: `/posts/${e.id}/`, title: e.data.title, id: `posts/${e.id}`,
      ref: { collection: "notebooks", id: e.id },
    });
  }
  for (const e of await getCollection("twinkle")) {
    insert(root, segments(e.filePath, ["twinkle", `${e.id}.md`]), {
      kind: "twinkle", url: `/twinkle/${e.id}/`, title: e.data.title, id: `twinkle/${e.id}`,
      ref: { collection: "twinkle", id: e.id },
    });
  }
  for (const e of await getCollection("projects")) {
    insert(root, segments(e.filePath, ["projects", `${e.id}.md`]), {
      kind: "md", url: `/projects/${e.id}/`, title: e.data.title,
      ref: { collection: "projects", id: e.id },
    });
  }
  for (const e of await getCollection("cv")) {
    insert(root, segments(e.filePath, ["cv", "cv.md"]), {
      kind: "md", url: "/cv/", title: e.data.title, ref: { collection: "cv", id: e.id },
    });
  }

  sortTree(root);
  assignDirUrls(root);
  return root;
}

// 폴더 주소는 경로 그대로(/posts/2026/). 같은 주소를 파일이 쓰고 있으면
// (예: /cv/ 는 cv.md) 폴더 쪽이 /cv/files/ 로 비켜 준다.
function assignDirUrls(root: VDir) {
  const fileUrls = new Set(walk(root).filter((n) => n.type === "file").map((n) => n.url));
  for (const n of walk(root)) {
    if (n.type !== "dir" || n === root) continue;
    const url = `/${n.path.slice(2)}/`;
    n.url = fileUrls.has(url) ? `${url}files/` : url;
  }
}

/** 트리의 모든 노드 (자기 자신 포함, 깊이 우선) */
export function walk(node: VNode): VNode[] {
  return node.type === "dir" ? [node, ...node.children.flatMap(walk)] : [node];
}

export function parentPath(path: string): string | null {
  const i = path.lastIndexOf("/");
  return i > 0 ? path.slice(0, i) : null;
}

export function findNode(root: VDir, path: string): VNode | undefined {
  if (path === root.path) return root;
  for (const c of root.children) {
    if (c.path === path) return c;
    if (c.type === "dir" && path.startsWith(c.path + "/")) return findNode(c, path);
  }
  return undefined;
}
