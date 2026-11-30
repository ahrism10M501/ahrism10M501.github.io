import type { GraphData } from "../lib/graph";

let ready: Promise<GraphData> | undefined;
export function loadWallpaperGraph() {
  return ready ??= fetch("/wallpaper-graph.json")
    .then((response) => {
      if (!response.ok) throw new Error(`Wallpaper graph: ${response.status}`);
      return response.json() as Promise<GraphData>;
    })
    .catch((error) => {
      ready = undefined;
      throw error;
    });
}
