// 터미널용 파일 트리. 탐색기와 같은 가상 파일 시스템을 평평한 목록으로.
import type { APIRoute } from "astro";
import { getVfs, walk } from "../lib/vfs";

export const GET: APIRoute = async () => {
  const root = await getVfs();
  const nodes = walk(root).map((n) =>
    n.type === "dir"
      ? { p: n.path, t: "d", u: n.url, lb: n.label }
      : { p: n.path, t: "f", k: n.kind, u: n.url, ti: n.title, s: n.size, d: n.date, tg: n.link ? undefined : n.tags, lk: n.link, o: n.order },
  );
  return new Response(JSON.stringify(nodes), { headers: { "Content-Type": "application/json" } });
};
