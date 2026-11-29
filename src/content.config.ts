// 콘텐츠 컬렉션 정의. 폴더 규칙은 _templates/*.md, eon-editor 설정은 .eon-editor.json.
import { defineCollection } from "astro:content";
import { glob, type Loader } from "astro/loaders";
import { z } from "astro/zod";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { parse as parseYaml } from "yaml";
import { normalizeTags } from "./lib/taxonomy";

// "2026/2026-03-24-nn1.md" -> { date: "2026-03-24", id: "2026/nn1" }
const DATED = /^(?:(\d{4})\/)?(\d{4}-\d{2}-\d{2})-(.+?)\.(?:md|ipynb)$/;
function datedId(entry: string): string {
  const m = entry.match(DATED);
  return m ? `${m[2].slice(0, 4)}/${m[3]}` : entry.replace(/\.(md|ipynb)$/, "");
}
function dateFromEntry(entry: string): string | undefined {
  return entry.match(DATED)?.[2];
}

// 표기 통일은 src/data/tags.yml
const tags = z.array(z.coerce.string()).default([]).transform(normalizeTags);
const optionalDate = z.coerce.date().optional();

const postSchema = z.object({
  title: z.string(),
  date: optionalDate, // 비우면 파일 이름의 날짜
  category: z.string().optional(), // 분야 키 (src/data/labels.yml post_categories)
  folder: z.string().optional(), // 분야 안 하위 폴더. "신경망/밑바닥부터" 처럼 / 로 더 깊게
  order: z.number().optional(), // 폴더 안 순서 (시리즈 1, 2, 3 …). 없으면 날짜순
  tags,
  summary: z.string().optional(),
  image: z.string().optional(),
  draft: z.boolean().default(false),
});

// .ipynb 글: 첫 markdown 셀의 --- 머리말 + 나머지 셀을 그대로 넘긴다.
function notebookLoader(base: string): Loader {
  return {
    name: "notebook-loader",
    async load({ store, parseData, generateDigest, logger }) {
      store.clear();
      const files = (readdirSync(base, { recursive: true }) as string[])
        .map((f) => f.replaceAll("\\", "/"))
        .filter((f) => f.endsWith(".ipynb"));
      for (const entry of files) {
        const raw = readFileSync(join(base, entry), "utf8");
        const nb = JSON.parse(raw);
        const cells = nb.cells ?? [];
        const first = cells[0];
        const src = first && first.cell_type === "markdown" ? [].concat(first.source).join("") : "";
        const fm = src.match(/^---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)([\s\S]*)$/);
        if (!fm) {
          logger.warn(`${entry}: 첫 셀에 머리말이 없어 건너뜀`);
          continue;
        }
        const id = datedId(entry);
        const meta = parseYaml(fm[1]) ?? {};
        const data = await parseData({
          id,
          // 머리말 셀에 본문이 이어지면 그 부분을 첫 셀로 남긴다
          data: {
            ...meta,
            date: meta.date ?? dateFromEntry(entry),
            cells: fm[2].trim() ? [{ ...first, source: fm[2].trim() }, ...cells.slice(1)] : cells.slice(1),
          },
        });
        store.set({ id, data, filePath: join(base, entry), digest: generateDigest(raw) });
      }
    },
  };
}

const posts = defineCollection({
  loader: glob({
    base: "./src/content/posts",
    pattern: ["**/[^_]*.md", "!**/README.md"],
    generateId: ({ entry }) => datedId(entry),
  }),
  schema: postSchema,
});

const notebooks = defineCollection({
  loader: notebookLoader("./src/content/posts"),
  schema: postSchema.extend({ cells: z.array(z.any()) }),
});

const twinkle = defineCollection({
  loader: glob({
    base: "./src/content/twinkle",
    pattern: ["**/[^_]*.md", "!**/README.md"],
    generateId: ({ entry }) => datedId(entry),
  }),
  schema: z.object({
    title: z.string(),
    date: optionalDate,
    // 모르는 값(eon-editor 기본값 notice 등)은 thought로
    category: z.enum(["thought", "idea", "debug", "log"]).catch("thought"),
    tags,
  }),
});

const projects = defineCollection({
  loader: glob({ base: "./src/content/projects", pattern: ["**/[^_]*.md", "!**/README.md"] }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    repo: z.string().optional(), // owner/name
    org: z.string().optional(), // GitHub 조직
    site: z.url().optional(),
    image: z.string().optional(),
    tags,
    status: z.enum(["active", "done", "archived"]).default("active"),
    year: z.number(),
    featured: z.boolean().default(false),
  }),
});

const cv = defineCollection({
  // cv.md = 이력서 본문, links.md = 연락처·프로필 링크 모음
  loader: glob({ base: "./src/content/cv", pattern: ["cv.md", "links.md"] }),
  schema: z.object({
    title: z.string(),
    name: z.string().optional(),
    headline: z.string().optional(),
    links: z.record(z.string(), z.string()).default({}),
  }),
});

export const collections = { posts, notebooks, twinkle, projects, cv };
