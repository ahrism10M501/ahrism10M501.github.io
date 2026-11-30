import { getEntry } from "astro:content";
import { notebookImages } from "./notebook";
import type { VNode } from "./vfs";

export function markdownExcerpt(markdown: string) {
  return markdown.replace(/^```[^\n]*\n[\s\S]*?^```[ \t]*$/gm, "").split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter((block) => /^[\p{L}\p{N}“"'*]/u.test(block))
    .map((block) => block
      .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
      .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
      .replace(/<[^>]+>|[*_`]/g, "")
      .replace(/\s+/g, " ")
      .trim())
    .find(Boolean);
}

export async function shareMetadata(node: VNode) {
  if (node.type === "dir") return { description: node.meta.description };
  if (!node.ref) return {};
  const entry = await getEntry(node.ref.collection, node.ref.id);
  if (!entry) return {};

  const { data } = entry;
  const cells = "cells" in data ? data.cells : undefined;
  const markdown = entry.body ?? cells
    ?.filter((cell) => cell.cell_type === "markdown")
    .map((cell) => Array.isArray(cell.source) ? cell.source.join("") : String(cell.source ?? ""))
    .join("\n\n") ?? "";
  const prose = markdown.replace(/^```[^\n]*\n[\s\S]*?^```[ \t]*$/gm, "");
  const summary = ("summary" in data ? data.summary : undefined) ?? ("headline" in data ? data.headline : undefined);
  const description = summary?.trim() || markdownExcerpt(markdown) || node.title;
  const inlineImage = prose.match(/!\[[^\]]*\]\(<?((?:\/(?!\/)|https?:\/\/)[^\s)>]+)/i)?.[1];
  const notebookImage = cells && notebookImages(entry.id, cells)[0];
  const image = ("image" in data && data.image?.trim()) || inlineImage || (notebookImage && `/nb/${notebookImage.path}`);
  return {
    description: description && (description.length > 160 ? description.slice(0, 157).trimEnd() + "…" : description),
    image,
  };
}
