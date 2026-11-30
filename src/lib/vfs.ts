// 가상 파일 시스템: src/content/ 의 실제 파일 트리를 홈 폴더(~)로 보여준다.
// 탐색기, 데스크톱 아이콘, (나중에) Files 창과 터미널이 모두 이 트리 하나를 본다.
import { getCollection } from "astro:content";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { parse as parseYaml } from "yaml";
import { renderMarkdown } from "./markdown";
import { categories, entryDate, segmentOf } from "./taxonomy";
import { linkLabel } from "./link-label";

export type FileKind = "md" | "ipynb" | "twinkle" | "pdf" | "image" | "code" | "text" | "url";

// public/ 아래 첨부 파일: 페이지 없이 원본 주소로 열고, 창은 브라우저에서 만든다.
const ASSET_KIND: [RegExp, FileKind][] = [
  [/\.(png|jpe?g|webp|gif|svg|avif)$/i, "image"],
  [/\.pdf$/i, "pdf"],
  [/\.(py|js|ts|sh|c|h|cpp|java|json|ya?ml|toml|html|css|ipynb)$/i, "code"],
  [/\.(txt|md|csv|log)$/i, "text"],
];
export const isAssetKind = (k: string) => k === "image" || k === "pdf" || k === "code" || k === "text";

export interface VFile {
  type: "file";
  name: string;
  path: string; // "~/posts/2026/2026-03-24-nn1.md"
  kind: FileKind;
  url: string; // 이 파일의 정적 주소. 창을 열 때 주소 표시줄에도 쓴다.
  title?: string;
  id?: string; // 콘텐츠 id (배경 그래프 노드와 연결)
  ref?: { collection: "posts" | "notebooks" | "twinkle" | "projects" | "cv"; id: string };
  size?: number; // 바이트
  date?: string; // YYYY-MM-DD (글은 머리말 날짜, 첨부는 수정 시각)
  tags?: string[];
  order?: number; // 폴더 안 순서 (시리즈)
  /** 바로가기: 분야·태그 폴더 안의 항목은 실제 파일(연도 폴더) 경로를 가리킨다 */
  link?: string;
}

export type FolderTone = "magenta" | "violet" | "blue" | "gray" | "amber" | "green";

/** 폴더 모양: 그 폴더의 README.md 머리말에서 읽는다. 없으면 기본값. */
export interface FolderMeta {
  tone: FolderTone;
  icon?: string; // 폴더 앞면에 찍히는 Lucide 아이콘
  label?: string; // 아이콘 대신 짧은 글자 (연도 폴더는 자동으로 연도)
  cover?: string; // 폴더 틈으로 삐져나오는 대표 사진
  description?: string;
  readme?: string; // README 본문 HTML (Files 창 아래에 보인다)
}

export interface VDir {
  type: "dir";
  name: string;
  path: string;
  url: string; // 폴더 창 주소. "~" -> /home/, "~/posts/2026" -> /posts/2026/
  children: VNode[];
  meta: FolderMeta;
  label?: string; // 보이는 이름 (주소 조각 name 과 다를 때: "ai" → "AI·머신러닝")
  rank?: number; // 정렬 순서를 정해 둔 폴더 (분야는 labels.yml 순서)
  preset?: Partial<FolderMeta>; // README 가 없을 때의 모양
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

function fileSize(filePath: string | undefined): number | undefined {
  try {
    return filePath ? statSync(filePath).size : undefined;
  } catch {
    return undefined;
  }
}
const ymd = (d: Date | undefined) => (d ? new Date(d).toISOString().slice(0, 10) : undefined);

function insert(root: VDir, segs: string[], file: Omit<VFile, "type" | "name" | "path">): VFile {
  let dir = root;
  for (const seg of segs.slice(0, -1)) {
    let next = dir.children.find((c): c is VDir => c.type === "dir" && c.name === seg);
    if (!next) {
      next = { type: "dir", name: seg, path: `${dir.path}/${seg}`, url: "", children: [], meta: { tone: "gray" } };
      dir.children.push(next);
    }
    dir = next;
  }
  const name = segs[segs.length - 1];
  const node: VFile = { type: "file", name, path: `${dir.path}/${name}`, ...file };
  dir.children.push(node);
  return node;
}

function subdir(parent: VDir, name: string, extra: Partial<VDir> = {}): VDir {
  let d = parent.children.find((c): c is VDir => c.type === "dir" && c.name === name);
  if (!d) {
    d = { type: "dir", name, path: `${parent.path}/${name}`, url: "", children: [], meta: { tone: "gray" }, ...extra };
    parent.children.push(d);
  }
  return d;
}

function subdirPath(root: VDir, segs: string[]): VDir {
  return segs.reduce((d, s) => subdir(d, s), root);
}

type ImageOwner = { dirs: string[]; label: string };

/**
 * 사진은 글별 폴더에 둔다: public/images/2025/simple-alu/, projects/<id>/, twinkle/YYYY/<slug>/
 * (eon-editor 의 imagePostFolders 가 이렇게 저장한다). 다른 곳에 있는 사진도
 * ~/images 에서는 그 사진을 쓰는 글의 폴더에 보인다. 아무 글도 안 쓰는 예전식 평평한 사진은
 * 이름 앞부분(`2026-nn2-`)이 같은 사진의 글로, 그것도 없으면 실제 위치에 둔다.
 */
async function imageOwners() {
  const byFile = new Map<string, ImageOwner>();
  const stem = (p?: string) => (p ?? "").replaceAll("\\", "/").split("/").pop()!.replace(/\.[^.]+$/, "");
  const scan = (filePath: string | undefined, owner: ImageOwner) => {
    let raw = "";
    try {
      raw = filePath ? readFileSync(filePath, "utf8") : "";
    } catch {
      return;
    }
    for (const m of raw.matchAll(/\/images\/([\w./%-]+?\.(?:png|jpe?g|webp|gif|svg|avif))/gi)) {
      const rel = decodeURIComponent(m[1]);
      if (!byFile.has(rel)) byFile.set(rel, owner); // 먼저 쓴 글이 주인 (글 → Twinkle → 프로젝트 → CV)
    }
  };
  const dated = async (name: "posts" | "notebooks" | "twinkle", top: string[] = []) => {
    for (const e of await getCollection(name)) {
      if ("draft" in e.data && e.data.draft) continue;
      const year = segments(e.filePath, []).find((s) => /^\d{4}$/.test(s)) ?? String(entryDate(e)?.getFullYear() ?? "");
      const slug = stem(e.filePath).replace(/^\d{4}-\d{2}-\d{2}-/, "") || e.id;
      scan(e.filePath, { dirs: [...top, year, slug].filter(Boolean), label: e.data.title });
    }
  };
  await dated("posts");
  await dated("notebooks");
  await dated("twinkle", ["twinkle"]);
  for (const e of await getCollection("projects")) scan(e.filePath, { dirs: ["projects", e.id], label: e.data.title });
  for (const e of await getCollection("cv")) scan(e.filePath, { dirs: ["cv"], label: "CV" });

  const known = [...byFile.entries()];
  return {
    of(rel: string): ImageOwner | undefined {
      const hit = byFile.get(rel);
      if (hit) return hit;
      // 이름 앞부분이 가장 길게 겹치는 사진의 글. "2026-nn2-" 처럼 연도 뒤 한 조각 이상 같아야 한다.
      let best: ImageOwner | undefined, bestLen = 0;
      for (const [f, o] of known) {
        let i = 0;
        while (i < f.length && f[i] === rel[i]) i++;
        const common = f.slice(0, f.lastIndexOf("-", i - 1) + 1); // 하이픈에서 끊는다
        if (/^\d{4}-[^-]+-/.test(common) && common.length > bestLen) [best, bestLen] = [o, common.length];
      }
      return best;
    },
  };
}

/** 실제 파일을 가리키는 바로가기를 dir 안에 만든다 */
function linkInto(dir: VDir, target: VFile) {
  const { type: _t, name, path, ...rest } = target;
  dir.children.push({ type: "file", name, path: `${dir.path}/${name}`, ...rest, link: path });
}

function sortTree(dir: VDir) {
  // 폴더 먼저 (순서를 정해 둔 분야 폴더 → 이름순, 연도 폴더는 최신이 위로),
  // 파일은 order(시리즈) → 이름(= 날짜)순.
  dir.children.sort((a, b) => {
    if (a.type !== b.type) return a.type === "dir" ? -1 : 1;
    if (a.type === "dir" && b.type === "dir") {
      if (a.rank !== undefined || b.rank !== undefined) return (a.rank ?? 1e9) - (b.rank ?? 1e9);
      const years = /^\d{4}$/.test(a.name) && /^\d{4}$/.test(b.name);
      return years ? b.name.localeCompare(a.name) : (a.label ?? a.name).localeCompare(b.label ?? b.name, "ko");
    }
    const ao = (a as VFile).order, bo = (b as VFile).order;
    if (ao !== undefined || bo !== undefined) return (ao ?? 1e9) - (bo ?? 1e9) || a.name.localeCompare(b.name);
    return a.name.localeCompare(b.name);
  });
  for (const c of dir.children) if (c.type === "dir") sortTree(c);
}

let cached: Promise<VDir> | undefined;

export function getVfs(): Promise<VDir> {
  cached ??= build();
  return cached;
}

async function build(): Promise<VDir> {
  const root: VDir = { type: "dir", name: "~", path: "~", url: "/home/", children: [], meta: { tone: "gray" } };
  for (const name of ["posts", "twinkle", "projects", "cv", "images", "files"]) {
    root.children.push({ type: "dir", name, path: `~/${name}`, url: "", children: [], meta: { tone: "gray" } });
  }
  // public/images → ~/images, public/files → ~/files
  const owners = await imageOwners();
  for (const top of ["images", "files"]) {
    const base = join("public", top);
    let entries: string[] = [];
    try {
      entries = (readdirSync(base, { recursive: true }) as string[]).map((f) => f.replaceAll("\\", "/"));
    } catch {
      continue;
    }
    for (const rel of entries.sort()) {
      const abs = join(base, rel);
      const st = statSync(abs);
      if (!st.isFile() || rel.split("/").some((s) => s.startsWith(".")) || /(^|\/)README\.md$/.test(rel)) continue;
      const kind = ASSET_KIND.find(([re]) => re.test(rel))?.[1] ?? "text";
      const name = rel.split("/").pop()!;
      const owner = top === "images" ? owners.of(rel) : undefined;
      let segs = [top, ...rel.split("/")];
      if (owner) {
        segs = [top, ...owner.dirs, name];
        // 폴더 이름은 슬러그, 보이는 이름은 글 제목
        subdir(subdirPath(root, segs.slice(0, -2)), owner.dirs.at(-1)!, { label: owner.label });
      }
      insert(root, segs, { kind, url: `/${top}/${rel}`, size: st.size, date: ymd(st.mtime) });
    }
  }

  // 글: 실제 위치는 연도 폴더. 분야·하위 폴더·태그는 바로가기로 얹는다.
  const placed: { node: VFile; category?: string; folder?: string }[] = [];
  const posts = (await getCollection("posts")).filter((e) => !e.data.draft);
  for (const e of posts) {
    const node = insert(root, segments(e.filePath, ["posts", `${e.id}.md`]), {
      kind: "md", url: `/posts/${e.id}/`, title: e.data.title, id: `posts/${e.id}`,
      ref: { collection: "posts", id: e.id }, size: fileSize(e.filePath), date: ymd(entryDate(e)),
      tags: e.data.tags, order: e.data.order,
    });
    placed.push({ node, category: e.data.category, folder: e.data.folder });
  }
  const notebooks = (await getCollection("notebooks")).filter((e) => !e.data.draft);
  for (const e of notebooks) {
    const node = insert(root, segments(e.filePath, ["posts", `${e.id}.ipynb`]), {
      kind: "ipynb", url: `/posts/${e.id}/`, title: e.data.title, id: `posts/${e.id}`,
      ref: { collection: "notebooks", id: e.id }, size: fileSize(e.filePath), date: ymd(entryDate(e)),
      tags: e.data.tags, order: e.data.order,
    });
    placed.push({ node, category: e.data.category, folder: e.data.folder });
  }
  for (const e of await getCollection("twinkle")) {
    const node = insert(root, segments(e.filePath, ["twinkle", `${e.id}.md`]), {
      kind: "twinkle", url: `/twinkle/${e.id}/`, title: e.data.title, id: `twinkle/${e.id}`,
      ref: { collection: "twinkle", id: e.id }, size: fileSize(e.filePath), date: ymd(entryDate(e)),
      tags: e.data.tags,
    });
    placed.push({ node });
  }
  insert(root, ["twinkle", "observation.log"], { kind: "text", url: "/assets/observation.log" });
  for (const e of await getCollection("projects")) {
    insert(root, segments(e.filePath, ["projects", `${e.id}.md`]), {
      kind: "md", url: `/projects/${e.id}/`, title: e.data.title, id: `projects/${e.id}`,
      ref: { collection: "projects", id: e.id }, size: fileSize(e.filePath),
    });
  }
  for (const e of await getCollection("cv")) {
    insert(root, segments(e.filePath, ["cv", "cv.md"]), {
      kind: "md", url: e.id === "cv" ? "/cv/" : `/cv/${e.id}/`, title: e.data.title, ref: { collection: "cv", id: e.id },
      size: fileSize(e.filePath),
    });
    if (e.id === "links") {
      for (const [key, value] of Object.entries(e.data.links)) {
        const url = URL.parse(value);
        if (url?.protocol !== "https:") continue;
        insert(root, ["cv", `${linkLabel(key)}.url`], { kind: "url", url: url.href });
      }
    }
  }

  // cv.pdf 는 빌드 마지막에 cv.md 로 만든다 (scripts/cv-pdf.mjs)
  const cvDir = root.children.find((c): c is VDir => c.type === "dir" && c.name === "cv");
  cvDir?.children.push({ type: "file", name: "cv.pdf", path: "~/cv/cv.pdf", kind: "pdf", url: "/cv/cv.pdf", title: "CV (PDF)" });

  addCategoryFolders(root, placed);
  addTagFolders(root, placed.map((p) => p.node));

  sortTree(root);
  assignDirUrls(root);
  await assignFolderMeta(root);
  return root;
}

// ~/posts/<분야>/<folder…>/ : labels.yml 의 post_categories 순서대로
function addCategoryFolders(root: VDir, placed: { node: VFile; category?: string; folder?: string }[]) {
  const postsDir = subdir(root, "posts");
  const cats = categories();
  const known = new Map(cats.map((c, i) => [c.key, { ...c, rank: i }]));
  for (const { node, category, folder } of placed) {
    if (!node.path.startsWith("~/posts/")) continue;
    let cat = category ? known.get(category) : undefined;
    if (!cat) {
      console.warn(`[분류] ${node.path}: category "${category ?? ""}" 가 src/data/labels.yml 에 없어서 "분류 안 됨" 폴더에 넣습니다`);
      cat = { key: "unsorted", label: "분류 안 됨", tone: "gray", icon: "folder", rank: cats.length };
    }
    let dir = subdir(postsDir, segmentOf(cat.key), {
      label: cat.label, rank: cat.rank, preset: { tone: cat.tone, icon: cat.icon },
    });
    for (const part of (folder ?? "").split("/").map((s) => s.trim()).filter(Boolean)) {
      dir = subdir(dir, segmentOf(part), { label: part });
    }
    linkInto(dir, node);
  }
  // 순서(order)가 있는 하위 폴더 = 시리즈: 번호 목록 아이콘
  const mark = (d: VDir) => {
    for (const c of d.children) if (c.type === "dir") mark(c);
    if (d.rank === undefined && d.children.some((c) => c.type === "file" && c.order !== undefined)) d.preset ??= { icon: "list-ordered" };
  };
  for (const c of postsDir.children) if (c.type === "dir" && c.rank !== undefined) mark(c);
}

// ~/tags/<태그>/ : 글·노트북·Twinkle 바로가기
function addTagFolders(root: VDir, nodes: VFile[]) {
  const withTags = nodes.filter((n) => n.tags?.length);
  if (!withTags.length) return;
  const tagsDir = subdir(root, "tags");
  for (const n of withTags) {
    for (const tag of n.tags!) linkInto(subdir(tagsDir, segmentOf(tag), { label: tag }), n);
  }
}

// ── 폴더 모양 ──
const TOP_DEFAULTS: Record<string, Partial<FolderMeta>> = {
  "~": { tone: "gray", icon: "house" },
  "~/posts": { tone: "magenta", icon: "book-open" },
  "~/twinkle": { tone: "violet", icon: "sparkles" },
  "~/projects": { tone: "blue", icon: "rocket" },
  "~/cv": { tone: "gray", icon: "id-card" },
  "~/images": { tone: "amber", icon: "image" },
  "~/files": { tone: "green", icon: "paperclip" },
  "~/tags": { tone: "blue", icon: "tags" },
};
const TONES = new Set(["magenta", "violet", "blue", "gray", "amber", "green"]);

function readmeFile(dirPath: string): string | null {
  // ~ → src/content/README.md, ~/posts/2026 → src/content/posts/2026/README.md
  const rel = dirPath === "~" ? "" : dirPath.slice(2);
  for (const base of ["src/content", "public"]) {
    if (base === "public" && !/^(images|files)(\/|$)/.test(rel)) continue;
    const f = join(base, rel, "README.md");
    if (existsSync(f)) return f;
  }
  return null;
}

async function assignFolderMeta(dir: VDir, parent?: FolderMeta) {
  // 바탕: 부모 색 → 기본값 → 분야 설정(labels.yml) → README.md 머리말 순으로 덮어쓴다
  const meta: FolderMeta = { tone: parent?.tone ?? "gray", ...TOP_DEFAULTS[dir.path], ...dir.preset };
  if (/^\d{4}$/.test(dir.name)) meta.label = dir.name; // 연도 폴더
  const file = readmeFile(dir.path);
  if (file) {
    const raw = readFileSync(file, "utf8");
    const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
    const fm = (m ? parseYaml(m[1]) : null) ?? {};
    const body = (m ? m[2] : raw).trim();
    if (typeof fm.icon === "string") { meta.icon = fm.icon; delete meta.label; }
    if (typeof fm.label === "string") { meta.label = fm.label.slice(0, 4); delete meta.icon; }
    if (typeof fm.cover === "string") meta.cover = fm.cover;
    if (typeof fm.color === "string" && TONES.has(fm.color)) meta.tone = fm.color as FolderTone;
    if (typeof fm.description === "string") meta.description = fm.description;
    if (body) {
      meta.readme = await renderMarkdown(body);
      meta.description ??= body.split("\n").find((l) => l.trim() && !l.startsWith("#"))?.replace(/[*`_]/g, "").trim();
    }
  }
  dir.meta = meta;
  for (const c of dir.children) if (c.type === "dir") await assignFolderMeta(c, meta);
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

/** 글이 놓인 분야 폴더 경로(분야 → 하위 폴더)와, 순서가 있는 폴더면 시리즈 이웃 */
export function placeOf(root: VDir, realPath: string) {
  const posts = root.children.find((c): c is VDir => c.type === "dir" && c.name === "posts");
  if (!posts) return null;
  const find = (dir: VDir, trail: VDir[]): { trail: VDir[]; dir: VDir } | null => {
    for (const c of dir.children) {
      if (c.type === "file" && c.link === realPath) return { trail, dir };
      if (c.type === "dir" && (trail.length || c.rank !== undefined)) {
        const hit = find(c, [...trail, c]);
        if (hit) return hit;
      }
    }
    return null;
  };
  const hit = find(posts, []);
  if (!hit) return null;
  const files = hit.dir.children.filter((c): c is VFile => c.type === "file");
  const series = files.some((f) => f.order !== undefined) ? files : null;
  const i = series ? series.findIndex((f) => f.link === realPath) : -1;
  return {
    trail: hit.trail,
    series: series && { dir: hit.dir, index: i, total: series.length, prev: series[i - 1], next: series[i + 1] },
  };
}

export function tagDirOf(root: VDir, tag: string): VDir | undefined {
  const tags = root.children.find((c): c is VDir => c.type === "dir" && c.name === "tags");
  return tags?.children.find((c): c is VDir => c.type === "dir" && c.label === tag);
}
