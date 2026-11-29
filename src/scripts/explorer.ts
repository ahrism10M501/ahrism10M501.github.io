// 오른쪽 탐색기: 펼치기/접기, 키보드 이동, 이름 검색, 폭 조절, 열고 닫기.
import { hoverNode, isNarrow, openPath, store } from "./bus";

const MIN_W = 200;
const MAX_W = 520;

// 트리는 페이지마다 넣지 않고 /explorer-tree/ 조각 하나를 받아 붙인다 (브라우저가 캐시한다).
// 창 관리자도 이 트리로 경로 ↔ 주소를 찾으므로, 다 붙을 때까지 기다릴 수 있게 약속을 내보낸다.
let ready: () => void;
export const explorerReady = new Promise<void>((r) => (ready = r));
// 트리가 붙기 전에 열린 창(주소로 바로 들어온 글)도 표시할 수 있게 마지막 값을 기억한다
let activePath: string | null = null;
window.addEventListener("shell:active-path", (e) => (activePath = (e as CustomEvent<string | null>).detail));

async function mountTree(tree: HTMLElement) {
  const rootItem = tree.querySelector<HTMLElement>(".is-root")!;
  try {
    const res = await fetch("/explorer-tree/");
    if (!res.ok) throw new Error(String(res.status));
    const tpl = document.createElement("template");
    tpl.innerHTML = await res.text();
    const sprite = tpl.content.querySelector("svg:not(.icon)");
    const group = tpl.content.querySelector("ul.tree-group");
    if (sprite) document.body.append(sprite);
    if (group) rootItem.querySelector(":scope > .tree-group")?.replaceWith(group);
  } catch {
    // 못 받으면 "홈 폴더 열기" 링크가 남는다
  }
}

export async function initExplorer() {
  const panel = document.getElementById("explorer");
  if (!panel) return ready();
  const tree = panel.querySelector<HTMLElement>('[role="tree"]')!;
  // 열림·폭은 트리를 기다리지 않고 먼저 (좁은 화면에서 잠깐 보였다 사라지지 않게)
  document.body.classList.toggle("explorer-closed", isNarrow() ? true : !store.get("explorer:open", true));
  document.documentElement.style.setProperty("--explorer-w", `${Math.min(MAX_W, Math.max(MIN_W, store.get("explorer:width", 272)))}px`);
  await mountTree(tree);
  const items = Array.from(tree.querySelectorAll<HTMLLIElement>('[role="treeitem"]'));
  const dirs = items.filter((li) => li.classList.contains("is-dir") && !li.classList.contains("is-root"));
  const search = panel.querySelector<HTMLInputElement>(".explorer-search input")!;
  const empty = panel.querySelector<HTMLElement>(".explorer-empty")!;

  // ── 펼침 상태 ──
  const defaults = defaultExpanded(dirs);
  let expanded = new Set(store.get<string[]>("explorer:expanded", defaults));
  const applyExpanded = () => {
    for (const li of dirs) li.setAttribute("aria-expanded", String(expanded.has(li.dataset.path!)));
  };
  applyExpanded();
  const setExpanded = (li: HTMLLIElement, open: boolean) => {
    if (li.classList.contains("is-root")) return li.setAttribute("aria-expanded", String(open));
    open ? expanded.add(li.dataset.path!) : expanded.delete(li.dataset.path!);
    li.setAttribute("aria-expanded", String(open));
    if (!filtering) store.set("explorer:expanded", [...expanded]);
  };

  // ── 포커스(roving tabindex) ──
  const visible = () => items.filter((li) => li.offsetParent !== null);
  const focusItem = (li: HTMLLIElement | undefined) => {
    if (!li) return;
    items.forEach((x) => (x.tabIndex = -1));
    li.tabIndex = 0;
    li.focus({ preventScroll: true });
    li.querySelector(".tree-row")?.scrollIntoView({ block: "nearest" });
  };
  const parentItem = (li: HTMLElement) => li.parentElement?.closest<HTMLLIElement>('[role="treeitem"]') ?? undefined;

  const activate = (li: HTMLLIElement) => {
    if (li.classList.contains("is-dir")) {
      setExpanded(li, li.getAttribute("aria-expanded") !== "true");
      return;
    }
    // 분야·태그 폴더 안의 바로가기는 실제 파일로 연다 (같은 글이면 같은 창)
    const path = li.dataset.link ?? li.dataset.path!;
    setActive(path);
    openPath({
      path,
      url: li.dataset.url,
      kind: li.dataset.kind,
      title: li.querySelector("a")?.title || undefined,
    });
    if (isNarrow()) setOpen(false);
  };

  tree.addEventListener("click", (e) => {
    const row = (e.target as HTMLElement).closest(".tree-row");
    if (!row) return;
    e.preventDefault();
    const li = row.closest<HTMLLIElement>('[role="treeitem"]')!;
    focusItem(li);
    activate(li);
  });

  tree.addEventListener("keydown", (e) => {
    const li = (e.target as HTMLElement).closest<HTMLLIElement>('[role="treeitem"]');
    if (!li) return;
    const list = visible();
    const i = list.indexOf(li);
    const isDir = li.classList.contains("is-dir");
    const open = li.getAttribute("aria-expanded") === "true";
    switch (e.key) {
      case "ArrowDown": focusItem(list[i + 1]); break;
      case "ArrowUp": focusItem(list[i - 1]); break;
      case "Home": focusItem(list[0]); break;
      case "End": focusItem(list[list.length - 1]); break;
      case "ArrowRight":
        if (isDir && !open) setExpanded(li, true);
        else if (isDir) focusItem(list[i + 1]);
        break;
      case "ArrowLeft":
        if (isDir && open) setExpanded(li, false);
        else focusItem(parentItem(li));
        break;
      case "Enter":
      case " ":
        activate(li);
        break;
      default:
        return;
    }
    e.preventDefault();
  });

  // ── 배경 그래프 연동: 콘텐츠와 태그 노드를 강조한다 ──
  tree.addEventListener("pointerover", (e) => {
    const li = (e.target as HTMLElement).closest(".tree-row")?.closest<HTMLLIElement>(".tree-item");
    hoverNode(li?.dataset.id ?? null);
  });
  tree.addEventListener("pointerleave", () => hoverNode(null));

  // ── 검색 ──
  let filtering = false;
  search.addEventListener("input", () => {
    const q = search.value.trim().toLowerCase();
    filtering = q.length > 0;
    items.forEach((li) => li.classList.remove("is-match", "is-filtered-out"));
    if (!filtering) {
      applyExpanded();
      empty.hidden = true;
      return;
    }
    const keep = new Set<HTMLLIElement>();
    // "#딥러닝" 은 태그로, 그 밖은 파일 이름·제목으로. 바로가기는 건너뛴다 (같은 글이 여러 번 나오지 않게)
    const tagQuery = q.startsWith("#") ? q.slice(1) : null;
    for (const li of items) {
      if (!li.classList.contains("is-file") || li.dataset.link) continue;
      const name = li.querySelector(".tree-name")?.textContent?.toLowerCase() ?? "";
      const title = li.querySelector("a")?.title.toLowerCase() ?? "";
      const tags = (li.dataset.tags ?? "").toLowerCase().split("\u001f").filter(Boolean);
      const hit = tagQuery !== null
        ? tagQuery === "" ? tags.length > 0 : tags.some((t) => t.includes(tagQuery))
        : name.includes(q) || title.includes(q);
      if (hit) {
        li.classList.add("is-match");
        for (let p: HTMLLIElement | undefined = li; p; p = parentItem(p)) keep.add(p);
      }
    }
    for (const li of items) {
      if (!keep.has(li)) li.classList.add("is-filtered-out");
      else if (li.classList.contains("is-dir")) li.setAttribute("aria-expanded", "true");
    }
    empty.hidden = keep.size > 0;
  });
  search.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      focusItem(visible().find((li) => li.classList.contains("is-match")) ?? visible()[0]);
    } else if (e.key === "Escape" && search.value) {
      search.value = "";
      search.dispatchEvent(new Event("input"));
    }
  });

  // ── 폭 조절 ──
  const setWidth = (w: number) => {
    const clamped = Math.round(Math.min(MAX_W, Math.max(MIN_W, w)));
    document.documentElement.style.setProperty("--explorer-w", `${clamped}px`);
    return clamped;
  };
  setWidth(store.get("explorer:width", 272));
  const handle = panel.querySelector<HTMLElement>(".explorer-resize")!;
  handle.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    handle.setPointerCapture(e.pointerId);
    panel.classList.add("is-resizing");
    const move = (ev: PointerEvent) => setWidth(window.innerWidth - ev.clientX);
    const up = (ev: PointerEvent) => {
      store.set("explorer:width", setWidth(window.innerWidth - ev.clientX));
      panel.classList.remove("is-resizing");
      handle.removeEventListener("pointermove", move);
      handle.removeEventListener("pointerup", up);
      window.dispatchEvent(new Event("resize"));
    };
    handle.addEventListener("pointermove", move);
    handle.addEventListener("pointerup", up);
  });

  // ── 열고 닫기 ──
  const toggles = document.querySelectorAll<HTMLButtonElement>('[data-action="toggle-explorer"]');
  const setOpen = (open: boolean) => {
    document.body.classList.toggle("explorer-closed", !open);
    toggles.forEach((b) => b.closest(".topbar") && b.setAttribute("aria-pressed", String(open)));
    if (!isNarrow()) store.set("explorer:open", open);
    window.dispatchEvent(new Event("resize"));
  };
  setOpen(isNarrow() ? false : store.get("explorer:open", true));
  toggles.forEach((b) =>
    b.addEventListener("click", () => setOpen(document.body.classList.contains("explorer-closed"))),
  );
  window.addEventListener("keydown", (e) => {
    if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === "e") {
      e.preventDefault();
      const willOpen = document.body.classList.contains("explorer-closed");
      setOpen(willOpen);
      if (willOpen) focusItem(items.find((li) => li.tabIndex === 0) ?? items[0]);
    }
  });

  // ── 지금 열린 파일 표시 ──
  function setActive(path: string | null) {
    // 실제 파일과 분야 폴더 쪽 바로가기만 (태그 폴더까지 다 칠하면 어지럽다)
    for (const li of items) {
      const on = !!path && (li.dataset.path === path || (li.dataset.link === path && !li.dataset.path!.startsWith("~/tags/")));
      li.classList.toggle("is-active", on);
    }
  }
  window.addEventListener("shell:active-path", (e) => setActive((e as CustomEvent<string | null>).detail));
  setActive(activePath);
  ready();
}

// 처음 방문: posts(분야 폴더가 보이게)와 twinkle만 펼친다.
function defaultExpanded(_dirs: HTMLLIElement[]): string[] {
  return ["~/posts", "~/twinkle"];
}
