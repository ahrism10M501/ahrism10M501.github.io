// Lucide(ISC) SVG 파일 읽기 (빌드 때만). Icon.astro 와 FolderGlyph 가 쓴다.
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const cache = new Map<string, string>();

export function lucideSvg(name: string): string {
  let svg = cache.get(name);
  if (svg === undefined) {
    let path: string;
    try {
      path = require.resolve(`lucide-static/icons/${name}.svg`);
    } catch {
      path = require.resolve("lucide-static/icons/file.svg"); // 이름을 잘못 쓰면 기본 아이콘
    }
    svg = readFileSync(path, "utf8").replace(/<!--.*?-->/s, "").trim();
    cache.set(name, svg);
  }
  return svg;
}

/** <svg> 껍데기를 벗긴 안쪽 도형들 */
export const lucideInner = (name: string) => lucideSvg(name).replace(/^[\s\S]*?<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "");
