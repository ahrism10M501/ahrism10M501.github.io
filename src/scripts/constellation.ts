import { openPath, toast } from "./bus";
import { loadFs, type FsNode } from "./fsdata";
import { h } from "./ui";
import { initWallpaper } from "./wallpaper";
import { loadWallpaperGraph } from "./wallpaper-graph";

export function initConstellation() {
  const overlay = h("section", {
    class: "constellation",
    "aria-label": "별자리 탐색, Esc로 닫기",
    tabindex: "-1",
    hidden: true,
  });
  document.body.append(overlay);

  let restoreSky: (() => void) | undefined;
  let trigger: HTMLButtonElement | undefined;
  let request = 0;

  function exit(restoreFocus: boolean) {
    request++;
    if (overlay.hidden) return;
    restoreSky?.();
    restoreSky = undefined;
    overlay.hidden = true;
    document.body.classList.remove("constellation-active");
    if (restoreFocus) trigger?.focus({ preventScroll: true });
  }

  document.getElementById("desktop")?.addEventListener("click", (event) => {
    if (!overlay.hidden && !(event.target as Element).closest("a, button")) exit(true);
  });
  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !overlay.hidden) {
      event.preventDefault();
      exit(true);
    }
  });
  window.addEventListener("shell:open", () => exit(false));
  document.getElementById("windows")?.addEventListener("click", async (event) => {
    const button = (event.target as Element).closest<HTMLButtonElement>("[data-constellation]");
    const id = button?.dataset.constellation;
    if (!button || !id) return;
    const current = ++request;

    try {
      const [wallpaper, graph, fs] = await Promise.all([initWallpaper(), loadWallpaperGraph(), loadFs()]);
      if (current !== request || !button.isConnected) return;
      const origin = graph.nodes.findIndex((node) => node.id === id);
      if (!wallpaper || origin === -1) throw new Error("Constellation unavailable");
      const byUrl = new Map(fs.all.filter((node) => !node.lk)
        .map((node) => [node.p.startsWith("~/tags/") ? node.u.toLowerCase() : node.u, node]));
      const neighbors = graph.edges
        .filter(([a, b]) => a === origin || b === origin)
        .sort((a, b) => b[2] - a[2])
        .map(([a, b]) => graph.nodes[a === origin ? b : a]);

      overlay.replaceChildren();
      const markers = new Map<string, { link: HTMLAnchorElement; file: FsNode; x: number; y: number }>();
      function open(file: FsNode, click: MouseEvent) {
        if (click.metaKey || click.ctrlKey || click.shiftKey || click.altKey) return;
        click.preventDefault();
        exit(false);
        openPath({ path: file.p, url: file.u, kind: file.t === "d" ? "dir" : file.k, title: file.ti });
      }
      for (const node of neighbors) {
        const file = byUrl.get(`/${node.id}/`);
        if (!file) continue;
        const label = node.kind === "tag" ? "#" + node.title : node.title;
        const marker = h("a", { class: "constellation-star", href: file.u, "aria-label": label, title: label });
        marker.addEventListener("click", (event) => {
          // The closest star wins where two touch targets overlap.
          let target = file;
          let distance = Infinity;
          if (event.detail) {
            for (const candidate of markers.values()) {
              const next = Math.hypot(candidate.x - event.clientX, candidate.y - event.clientY);
              if (next < distance) {
                distance = next;
                target = candidate.file;
              }
            }
          }
          open(target, event);
        });
        markers.set(node.id, { link: marker, file, x: 0, y: 0 });
        overlay.append(marker);
      }

      trigger = button;
      overlay.hidden = false;
      document.body.classList.add("constellation-active");
      overlay.focus({ preventScroll: true });
      restoreSky = wallpaper.explore(id, [...markers.keys()], (nodeId, x, y) => {
        const marker = markers.get(nodeId);
        if (!marker) return;
        marker.x = x;
        marker.y = y;
        marker.link.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
      });
    } catch {
      if (current === request) toast("별자리를 불러오지 못했어요", "잠시 후 다시 시도해 주세요.");
    }
  });
}
