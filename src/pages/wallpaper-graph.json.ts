// 배경 그래프(글·태그 연결). 모든 페이지가 같은 것을 쓰므로 한 번만 받는다 (src/scripts/wallpaper.ts).
import type { APIRoute } from "astro";
import { getWallpaperGraph } from "../lib/graph";

export const GET: APIRoute = async () =>
  new Response(JSON.stringify(await getWallpaperGraph()), { headers: { "Content-Type": "application/json" } });
