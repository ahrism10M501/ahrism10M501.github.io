// 분야(src/data/labels.yml)와 태그 표기(src/data/tags.yml). 빌드 때만 쓴다.
import { readFileSync } from "node:fs";
import { parse as parseYaml } from "yaml";
import type { FolderTone } from "./vfs";

export interface Category { key: string; label: string; icon?: string; tone: FolderTone }

const TONES = new Set(["magenta", "violet", "blue", "gray", "amber", "green"]);
const read = (f: string) => {
  try {
    return parseYaml(readFileSync(f, "utf8")) ?? {};
  } catch {
    return {};
  }
};

/** labels.yml 순서 그대로 */
export function categories(): Category[] {
  const y = read("src/data/labels.yml");
  const style = y.post_category_style ?? {};
  return Object.entries(y.post_categories ?? {}).map(([key, label]) => {
    const s = style[key] ?? {};
    return {
      key,
      label: String(label),
      icon: typeof s.icon === "string" ? s.icon : undefined,
      tone: (TONES.has(s.color) ? s.color : "gray") as FolderTone,
    };
  });
}

let aliasMap: Map<string, string> | undefined;
/** 표기 통일: aliases → 그 표기, 없으면 처음 나온 대소문자 표기를 그대로 */
export function normalizeTag(tag: string): string {
  if (!aliasMap) {
    aliasMap = new Map();
    for (const [from, to] of Object.entries(read("src/data/tags.yml").aliases ?? {})) {
      aliasMap.set(String(from).toLowerCase(), String(to));
    }
  }
  const t = tag.trim();
  return aliasMap.get(t.toLowerCase()) ?? t;
}

export function normalizeTags(tags: string[]): string[] {
  const seen = new Map<string, string>();
  for (const t of tags.map(normalizeTag).filter(Boolean)) if (!seen.has(t.toLowerCase())) seen.set(t.toLowerCase(), t);
  return [...seen.values()];
}

/** 폴더 이름 → 주소 조각 ("밑바닥부터 신경망" → "밑바닥부터-신경망") */
export const segmentOf = (name: string) => name.trim().replace(/\s+/g, "-").replace(/[\/?#%]/g, "");

/** 글 날짜: 머리말 date, 없으면 파일 이름 앞의 YYYY-MM-DD */
export function entryDate(e: { data: { date?: Date }; filePath?: string }): Date | undefined {
  if (e.data.date) return e.data.date;
  const m = e.filePath?.match(/(\d{4}-\d{2}-\d{2})-[^/]*$/);
  return m ? new Date(`${m[1]}T00:00:00Z`) : undefined;
}
