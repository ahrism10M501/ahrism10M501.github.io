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

/**
 * 같은 아이콘을 수백 번 찍는 곳(탐색기 트리)용: 도형은 <symbol> 하나로 두고 <use> 로 가리킨다.
 * symbols(names) 를 한 번 찍고, useIcon 으로 참조한다.
 */
const SPRITE_PREFIX = "xi-";
export function iconSymbols(names: Iterable<string>): string {
  const defs = [...new Set(names)].map((n) => `<symbol id="${SPRITE_PREFIX}${n}" viewBox="0 0 24 24">${lucideInner(n)}</symbol>`);
  return `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${defs.join("")}</svg>`;
}
export function useIcon(name: string, size: number, cls: string): string {
  // Lucide 의 선 굵기·색 속성은 바깥 <svg> 에 둔다 (<use> 안의 도형이 물려받는다)
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-${name} icon ${cls}" aria-hidden="true" focusable="false"><use href="#${SPRITE_PREFIX}${name}"/></svg>`;
}
