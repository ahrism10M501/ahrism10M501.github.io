// 터미널 cat/grep 용 본문: 경로 → 원문. 처음 cat/grep 할 때 한 번만 받는다.
import type { APIRoute } from "astro";
import { readFileSync } from "node:fs";
import { getEntry } from "astro:content";
import { getVfs, walk } from "../lib/vfs";
import { notebookText } from "../lib/notebook";

export const GET: APIRoute = async () => {
  const out: Record<string, string> = {};
  for (const n of walk(await getVfs())) {
    if (n.type !== "file" || n.link) continue; // 바로가기는 실제 파일 경로로 찾는다
    if (n.ref) {
      const e = await getEntry(n.ref.collection, n.ref.id);
      if (!e) continue;
      out[n.path] = n.kind === "ipynb"
        ? notebookText((e.data as any).cells)
        : e.filePath ? readFileSync(e.filePath, "utf8") : (e.body ?? "");
    } else if (n.kind === "code" || n.kind === "text") {
      out[n.path] = readFileSync(`public${decodeURI(n.url)}`, "utf8");
    }
  }
  return new Response(JSON.stringify(out), { headers: { "Content-Type": "application/json" } });
};
