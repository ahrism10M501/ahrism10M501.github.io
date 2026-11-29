// 배경화면 그래프 데이터. 지금은 태그 겹침(Jaccard)으로 잇는다.
// 나중에 Python 임베딩 파이프라인이 src/data/graph.json 을 만들면 그걸 우선 쓴다.
import { getCollection } from "astro:content";
import { segmentOf } from "./taxonomy";

export interface GraphNode { id: string; kind: "post" | "project" | "tag" | "twinkle"; title: string }
export interface GraphData { nodes: GraphNode[]; edges: [number, number, number][] }

const MIN_WEIGHT = 0.15;
const MAX_EDGES_PER_NODE = 6;

export async function getWallpaperGraph(): Promise<GraphData> {
  const items: { node: GraphNode; tags: Set<string> }[] = [];
  const tagsById = new Map<string, { title: string; members: number[] }>();
  const add = (id: string, kind: GraphNode["kind"], title: string, tags: string[]) => {
    const seenTagIds = new Set<string>();
    for (const tag of tags) {
      const key = `tags/${segmentOf(tag).toLowerCase()}`;
      if (seenTagIds.has(key)) continue;
      seenTagIds.add(key);
      const entry = tagsById.get(key) ?? { title: tag, members: [] };
      entry.members.push(items.length);
      tagsById.set(key, entry);
    }
    items.push({ node: { id, kind, title }, tags: new Set(tags.map((tag) => tag.toLowerCase())) });
  };

  for (const e of await getCollection("posts")) if (!e.data.draft) add(`posts/${e.id}`, "post", e.data.title, e.data.tags);
  for (const e of await getCollection("notebooks")) if (!e.data.draft) add(`posts/${e.id}`, "post", e.data.title, e.data.tags);
  for (const e of await getCollection("twinkle")) add(`twinkle/${e.id}`, "twinkle", e.data.title, e.data.tags);
  for (const e of await getCollection("projects")) add(`projects/${e.id}`, "project", e.data.title, e.data.tags);

  const candidates: [number, number, number][] = [];
  for (let i = 0; i < items.length; i++) {
    for (let j = i + 1; j < items.length; j++) {
      const a = items[i].tags, b = items[j].tags;
      let inter = 0;
      for (const t of a) if (b.has(t)) inter++;
      const union = a.size + b.size - inter;
      const w = union ? inter / union : 0;
      if (w >= MIN_WEIGHT) candidates.push([i, j, Math.round(w * 100) / 100]);
    }
  }
  candidates.sort((x, y) => y[2] - x[2]);
  const degree = new Array(items.length).fill(0);
  const edges = candidates.filter(([i, j]) => {
    if (degree[i] >= MAX_EDGES_PER_NODE || degree[j] >= MAX_EDGES_PER_NODE) return false;
    degree[i]++; degree[j]++;
    return true;
  });
  const nodes = items.map((x) => x.node);
  for (const [id, { title, members }] of tagsById) {
    const index = nodes.length;
    nodes.push({ id, kind: "tag", title });
    for (const member of members.slice(0, 2)) edges.push([member, index, 0.28]);
  }
  return { nodes, edges };
}
