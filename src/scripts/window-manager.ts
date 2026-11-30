// 창 관리자: 열기 · 포커스 · 끌기 · 크기 조절 · 최소화/최대화/닫기 · 화면 가장자리 스냅 · 주소 연결.
// 창 내용은 그 경로의 정적 페이지를 받아 와 .window 만 떼어 쓴다 (서버가 그린 HTML 그대로).
import { isNarrow, reducedMotion, toast, type OpenRequest } from "./bus";
import { icon, baseName, dirName } from "./ui";
import { initEditors } from "./apps/editor";
import { explorerReady } from "./explorer";
import { mountImageViewer, type AppContext } from "./apps/image";
import { mountTextViewer } from "./apps/text";
import { mountPdfViewer } from "./apps/pdf";
import { mountTerminal } from "./apps/terminal";
import { mountSettings } from "./apps/settings-app";
import { legacyTwinkleHashes } from "../data/legacy.mjs";
import { countView } from "./stats";

// 페이지 없이 브라우저에서 바로 만드는 창
const CLIENT_APPS: Record<string, { app: string; icon: string; w: number; h: number }> = {
  image: { app: "image", icon: "image", w: 860, h: 620 },
  pdf: { app: "pdf", icon: "file", w: 900, h: 680 },
  code: { app: "text", icon: "file-code", w: 780, h: 560 },
  text: { app: "text", icon: "file", w: 720, h: 520 },
};

type Rect = { x: number; y: number; w: number; h: number };
type Snap = "max" | "left" | "right" | null;

interface Win {
  el: HTMLElement;
  path: string;
  url: string;
  title: string; // 제목줄
  docTitle: string; // 브라우저 탭 제목
  snap: Snap; // 최대화 또는 반쪽 스냅 상태
  rect: Rect; // 스냅이 아닐 때의 위치·크기
  minimized: boolean;
  dock: HTMLLIElement;
  // Files 창 안에서의 뒤로/앞으로
  trail: { path: string; url: string }[];
  at: number;
}

const MIN_W = 340;
const MIN_H = 220;
const TITLE_H = 38;
const SNAP_EDGE = 6;
const EDGES = ["n", "s", "e", "w", "ne", "nw", "se", "sw"] as const;

const pageCache = new Map<string, Promise<Document>>();
function fetchPage(url: string): Promise<Document> {
  let p = pageCache.get(url);
  if (!p) {
    p = fetch(url).then(async (r) => {
      if (!r.ok) throw new Error(`${r.status} ${url}`);
      return new DOMParser().parseFromString(await r.text(), "text/html");
    });
    p.catch(() => pageCache.delete(url));
    pageCache.set(url, p);
  }
  return p;
}

export function initWindowManager() {
  const layer = document.getElementById("windows")!;
  const dockList = document.querySelector<HTMLUListElement>(".dock-windows")!;

  // 독의 열린 창 줄: 넘치면 스크롤되고, 가려진 쪽 끝을 흐리게 한다
  const horizontalDock = () => getComputedStyle(dockList).overflowX === "auto";
  const updateDockFade = () => {
    const h = horizontalDock();
    const pos = h ? dockList.scrollLeft : dockList.scrollTop;
    const max = h ? dockList.scrollWidth - dockList.clientWidth : dockList.scrollHeight - dockList.clientHeight;
    dockList.classList.toggle("more-start", pos > 2);
    dockList.classList.toggle("more-end", pos < max - 2);
  };
  dockList.addEventListener("scroll", updateDockFade, { passive: true });
  new ResizeObserver(updateDockFade).observe(dockList);
  new MutationObserver(updateDockFade).observe(dockList, { childList: true });
  // 페이지 전체가 움직이지 않도록 scrollIntoView 대신 목록 안에서만 스크롤
  const revealInDock = (li: HTMLElement) => {
    const h = horizontalDock();
    const start = h ? li.offsetLeft : li.offsetTop;
    const size = h ? li.offsetWidth : li.offsetHeight;
    const view = h ? dockList.clientWidth : dockList.clientHeight;
    const pos = h ? dockList.scrollLeft : dockList.scrollTop;
    const pad = 16;
    let next = pos;
    if (start - pad < pos) next = start - pad;
    else if (start + size + pad > pos + view) next = start + size + pad - view;
    if (next !== pos) dockList.scrollTo({ [h ? "left" : "top"]: Math.max(0, next), behavior: reduced() ? "auto" : "smooth" });
  };
  const wins: Win[] = [];
  let z = 10;
  let uid = 0;
  let cascade = 0;
  const reduced = () => reducedMotion();

  const preview = document.createElement("div");
  preview.className = "snap-preview";
  preview.hidden = true;
  layer.append(preview);

  // 경로 ↔ 주소 표: 탐색기 트리에 다 있다. 트리는 따로 받아 오므로 붙은 뒤에 채운다.
  const urlOfPath = new Map<string, string>();
  const pathOfUrl = new Map<string, string>();
  explorerReady.then(() => {
    document.querySelectorAll<HTMLElement>("#explorer [data-path][data-url]").forEach((el) => {
      urlOfPath.set(el.dataset.path!, el.dataset.url!);
      // 바로가기는 실제 파일과 주소가 같다: 주소 → 경로는 실제 파일 쪽으로
      if (!el.dataset.link) pathOfUrl.set(el.dataset.url!, el.dataset.path!);
    });
  });

  const bounds = () => ({ w: layer.clientWidth, h: layer.clientHeight });
  const focused = () => wins.find((w) => w.el.classList.contains("is-focused"));
  const topVisible = () =>
    wins.filter((w) => !w.minimized).sort((a, b) => +b.el.style.zIndex - +a.el.style.zIndex)[0];

  // ── 위치 적용 ──
  function apply(win: Win) {
    const { el, rect, snap } = win;
    const narrow = isNarrow();
    el.classList.toggle("is-maximized", snap === "max" || narrow);
    el.classList.toggle("is-snap-left", !narrow && snap === "left");
    el.classList.toggle("is-snap-right", !narrow && snap === "right");
    el.style.left = `${rect.x}px`;
    el.style.top = `${rect.y}px`;
    el.style.width = `${rect.w}px`;
    el.style.height = `${rect.h}px`;
    const maxBtn = el.querySelector<HTMLButtonElement>('[data-win="maximize"]');
    if (maxBtn) {
      const label = snap === "max" ? "원래 크기로" : "최대화";
      maxBtn.setAttribute("aria-label", label);
      maxBtn.title = label;
    }
  }
  function clampRect(r: Rect): Rect {
    const b = bounds();
    const w = Math.min(Math.max(r.w, MIN_W), b.w);
    const h = Math.min(Math.max(r.h, MIN_H), b.h);
    // 제목줄은 항상 화면 안에, 가로로는 최소 120px 보이게
    const x = Math.min(Math.max(r.x, 120 - w), b.w - 120);
    const y = Math.min(Math.max(r.y, 0), b.h - TITLE_H);
    return { x, y, w, h };
  }
  function nextRect(): Rect {
    const b = bounds();
    const w = Math.min(920, b.w - 80);
    const h = Math.min(660, b.h - 48);
    const step = (cascade++ % 6) * 28;
    return clampRect({ x: Math.max(16, (b.w - w) / 2 - 60) + step, y: 16 + step, w, h });
  }

  // ── 주소·제목 ──
  function syncLocation(win: Win | undefined, mode: "push" | "replace" | "none") {
    const url = win?.url ?? "/";
    document.title = win ? `${win.docTitle} — ahrism` : "ahrism";
    window.dispatchEvent(new CustomEvent("shell:active-path", { detail: win?.path ?? null }));
    // 첨부·터미널 창은 자기 주소가 없다: 주소 표시줄은 그대로 둔다
    if (win && !win.url) return;
    if (mode === "none" || location.pathname === url) return;
    const state = { path: win?.path ?? null, url };
    mode === "push" ? history.pushState(state, "", url) : history.replaceState(state, "", url);
    // 창을 새로 열거나 폴더를 옮겼을 때만 센다 (포커스만 바뀐 건 세지 않는다)
    if (mode === "push" && win) countView(url, document.title);
  }

  // ── 포커스 ──
  function focus(win: Win, mode: "push" | "replace" | "none" = "replace") {
    if (win.minimized) restore(win, false);
    win.el.style.zIndex = String(++z);
    for (const w of wins) {
      const on = w === win;
      w.el.classList.toggle("is-focused", on);
      w.dock.querySelector("button")!.classList.toggle("is-focused", on);
    }
    revealInDock(win.dock);
    syncLocation(win, mode);
  }
  function focusTop(mode: "replace" | "none" = "replace") {
    const top = topVisible();
    if (top) focus(top, mode);
    else {
      wins.forEach((w) => w.el.classList.remove("is-focused"));
      syncLocation(undefined, mode);
    }
  }

  // ── 등록: 서버가 그린 창이든 받아 온 창이든 여기서 살아난다 ──
  function register(el: HTMLElement, opts: { maximized: boolean }): Win {
    const id = `w${++uid}`;
    el.id = id;
    const titleEl = el.querySelector<HTMLElement>(".window-title")!;
    titleEl.id = `${id}-title`;
    el.setAttribute("aria-labelledby", titleEl.id);
    for (const edge of EDGES) {
      const h = document.createElement("div");
      h.className = `window-edge edge-${edge}`;
      h.dataset.edge = edge;
      el.append(h);
    }

    const dock = document.createElement("li");
    dock.innerHTML = `<button type="button" class="dock-item is-running"><span class="dock-running" aria-hidden="true"></span></button>`;
    const dockBtn = dock.querySelector("button")!;
    dockBtn.prepend(el.querySelector(".window-icon svg")!.cloneNode(true));
    dockBtn.querySelector("svg")!.setAttribute("width", "22");
    dockBtn.querySelector("svg")!.setAttribute("height", "22");
    dockList.append(dock);

    const win: Win = {
      el,
      path: el.dataset.path!,
      url: el.dataset.url!,
      title: titleEl.textContent ?? "",
      docTitle: el.dataset.docTitle || titleEl.textContent || "",
      snap: opts.maximized ? "max" : null,
      rect: nextRect(),
      minimized: false,
      dock,
      trail: [{ path: el.dataset.path!, url: el.dataset.url! }],
      at: 0,
    };
    setDockLabel(win);
    wins.push(win);
    apply(win);
    wire(win);
    return win;
  }
  function setDockLabel(win: Win) {
    const b = win.dock.querySelector("button")!;
    b.title = win.title;
    b.setAttribute("aria-label", `${win.title} 창`);
  }

  function wire(win: Win) {
    const { el } = win;
    el.addEventListener("pointerdown", () => {
      if (!el.classList.contains("is-focused")) focus(win);
    }, { capture: true });

    el.querySelector('[data-win="close"]')!.addEventListener("click", () => close(win));
    el.querySelector('[data-win="minimize"]')!.addEventListener("click", () => minimize(win));
    el.querySelector('[data-win="maximize"]')!.addEventListener("click", () => toggleMax(win));
    const bar = el.querySelector<HTMLElement>(".window-titlebar")!;
    bar.addEventListener("dblclick", (e) => {
      if (!(e.target as HTMLElement).closest("button")) toggleMax(win);
    });
    bar.addEventListener("pointerdown", (e) => startDrag(win, e));
    el.querySelectorAll<HTMLElement>(".window-edge").forEach((h) =>
      h.addEventListener("pointerdown", (e) => startResize(win, h.dataset.edge!, e)),
    );

    win.dock.querySelector("button")!.addEventListener("click", () => {
      if (win.minimized) restore(win);
      else if (win.el.classList.contains("is-focused")) minimize(win);
      else focus(win);
    });

    el.addEventListener("keydown", (e) => {
      // Alt+↑ 최대화, Alt+↓ 최소화 (GNOME과 비슷하게, 브라우저와 덜 겹치는 키)
      if (e.altKey && e.key === "ArrowUp") { e.preventDefault(); toggleMax(win); }
      if (e.altKey && e.key === "ArrowDown") { e.preventDefault(); minimize(win); }
    });

    wireContent(win);
    initEditors(el);
  }

  // ── 끌기 (+ 가장자리 스냅) ──
  function startDrag(win: Win, e: PointerEvent) {
    if (e.button !== 0 || (e.target as HTMLElement).closest("button") || isNarrow()
      || document.body.classList.contains("constellation-active")) return;
    const layerBox = layer.getBoundingClientRect();
    const sx = e.clientX, sy = e.clientY;
    let start = { ...win.rect };
    let offX = sx - layerBox.left - start.x;
    let moved = false;
    let snapTo: Snap = null;

    const move = (ev: PointerEvent) => {
      if (!moved) {
        if (Math.hypot(ev.clientX - sx, ev.clientY - sy) < 4) return;
        moved = true;
        win.el.classList.add("is-moving");
        if (win.snap) {
          // 스냅된 창을 끌면 원래 크기로 돌아오며, 커서가 제목줄의 같은 비율 위치를 잡는다
          const ratio = (sx - layerBox.left - (win.snap === "right" ? layerBox.width / 2 : 0)) /
            (win.snap === "max" ? layerBox.width : layerBox.width / 2);
          win.snap = null;
          start = { ...win.rect, x: sx - layerBox.left - win.rect.w * ratio, y: 0 };
          offX = win.rect.w * ratio;
        }
      }
      const x = ev.clientX - layerBox.left - offX;
      const y = start.y + (ev.clientY - sy);
      win.rect = clampRect({ ...win.rect, x, y });
      apply(win);

      const px = ev.clientX - layerBox.left, py = ev.clientY - layerBox.top;
      snapTo = py <= SNAP_EDGE ? "max" : px <= SNAP_EDGE ? "left" : px >= layerBox.width - SNAP_EDGE ? "right" : null;
      showPreview(snapTo);
    };
    // 제목줄 밖으로 빠르게 끌어도 놓치지 않게 window에서 받는다
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      win.el.classList.remove("is-moving");
      showPreview(null);
      if (moved && snapTo) {
        win.snap = snapTo;
        apply(win);
      }
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
  }
  function showPreview(s: Snap) {
    preview.hidden = !s;
    preview.className = `snap-preview${s ? ` snap-${s}` : ""}`;
  }

  // ── 크기 조절 ──
  function startResize(win: Win, edge: string, e: PointerEvent) {
    if (e.button !== 0 || isNarrow()) return;
    e.preventDefault();
    e.stopPropagation();
    const h = e.currentTarget as HTMLElement;
    h.setPointerCapture(e.pointerId);
    if (win.snap) {
      // 스냅 상태에서 잡으면 지금 보이는 크기에서 시작
      const r = win.el.getBoundingClientRect(), lb = layer.getBoundingClientRect();
      win.rect = { x: r.left - lb.left, y: r.top - lb.top, w: r.width, h: r.height };
      win.snap = null;
      apply(win);
    }
    const s = { ...win.rect }, sx = e.clientX, sy = e.clientY;
    const b = bounds();
    win.el.classList.add("is-moving");
    const move = (ev: PointerEvent) => {
      const dx = ev.clientX - sx, dy = ev.clientY - sy;
      let { x, y, w, h: hh } = s;
      if (edge.includes("e")) w = Math.min(Math.max(MIN_W, s.w + dx), b.w - s.x);
      if (edge.includes("s")) hh = Math.min(Math.max(MIN_H, s.h + dy), b.h - s.y);
      if (edge.includes("w")) {
        w = Math.max(MIN_W, s.w - dx);
        x = s.x + s.w - w;
        if (x < 0) { w += x; x = 0; }
      }
      if (edge.includes("n")) {
        hh = Math.max(MIN_H, s.h - dy);
        y = s.y + s.h - hh;
        if (y < 0) { hh += y; y = 0; }
      }
      win.rect = { x, y, w, h: hh };
      apply(win);
    };
    const up = () => {
      h.removeEventListener("pointermove", move);
      h.removeEventListener("pointerup", up);
      h.removeEventListener("pointercancel", up);
      win.el.classList.remove("is-moving");
    };
    h.addEventListener("pointermove", move);
    h.addEventListener("pointerup", up);
    h.addEventListener("pointercancel", up);
  }

  // ── 최대화 / 최소화 / 복원 / 닫기 ──
  function toggleMax(win: Win) {
    win.snap = win.snap === "max" ? null : "max";
    win.rect = clampRect(win.rect);
    apply(win);
  }

  function dockTarget(win: Win) {
    const r = win.dock.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }
  function genieFrames(win: Win) {
    const r = win.el.getBoundingClientRect();
    const t = dockTarget(win);
    const dx = t.x - (r.left + r.width / 2), dy = t.y - (r.top + r.height / 2);
    return [
      { transform: "none", opacity: 1 },
      { transform: `translate(${dx}px, ${dy}px) scale(0.08)`, opacity: 0 },
    ];
  }

  function minimize(win: Win) {
    if (win.minimized) return;
    win.minimized = true;
    win.dock.querySelector("button")!.classList.add("is-minimized");
    const done = () => {
      win.el.classList.add("is-minimized");
      win.el.classList.remove("is-focused");
      focusTop();
    };
    if (reduced()) return done();
    win.el.animate(genieFrames(win), { duration: 220, easing: "cubic-bezier(.4,0,.8,.4)" }).finished.then(done);
  }

  function restore(win: Win, withFocus = true) {
    if (!win.minimized) return withFocus && focus(win);
    win.minimized = false;
    win.dock.querySelector("button")!.classList.remove("is-minimized");
    win.el.classList.remove("is-minimized");
    if (!reduced()) {
      win.el.animate(genieFrames(win).reverse(), { duration: 220, easing: "cubic-bezier(.2,.6,.4,1)" });
    }
    if (withFocus) focus(win);
  }

  function close(win: Win) {
    const i = wins.indexOf(win);
    if (i < 0) return;
    wins.splice(i, 1);
    win.dock.remove();
    const finish = () => {
      win.el.remove();
      focusTop();
    };
    if (reduced()) return finish();
    win.el.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "scale(0.96)" }], {
      duration: 140, easing: "ease-in",
    }).finished.then(finish);
  }

  function showDesktop() {
    const visible = wins.filter((w) => !w.minimized);
    if (visible.length) visible.forEach(minimize);
    else wins.forEach((w) => restore(w, false)), focusTop();
  }

  // ── 열기 ──
  async function open(req: OpenRequest, mode: "push" | "none" = "push") {
    const existing = wins.find((w) => w.path === req.path);
    if (existing) return focus(existing, mode === "push" ? "push" : "none");
    if (req.path === "app:terminal") return openTerminal();
    if (req.path === "app:settings") return openSettings();
    if (req.kind === "url" && req.url?.startsWith("https://")) {
      window.open(req.url, "_blank", "noopener");
      return;
    }
    await explorerReady;
    const kind = req.kind ?? kindOf(req.path);
    if (kind && CLIENT_APPS[kind]) return openClientApp(req, kind);

    const url = req.url ?? urlOfPath.get(req.path);
    if (!url) return toast("열 수 없음", req.path);
    let doc: Document;
    try {
      doc = await fetchPage(url);
    } catch {
      return toast("열지 못했습니다", url);
    }
    const src = doc.querySelector<HTMLElement>("#windows > .window");
    if (!src) return toast("열지 못했습니다", url);
    const el = document.importNode(src, true);
    el.classList.remove("is-maximized");
    layer.append(el);
    const win = register(el, { maximized: false });
    if (!reduced()) {
      el.animate([{ opacity: 0, transform: "scale(0.97)" }, { opacity: 1, transform: "none" }], {
        duration: 140, easing: "ease-out",
      });
    }
    focus(win, mode);
    el.focus({ preventScroll: true });
  }

  // ── 브라우저에서 만드는 창 ──
  function kindOf(path: string): string | undefined {
    const el = document.querySelector<HTMLElement>(`#explorer [data-path="${CSS.escape(path)}"]`);
    return el?.classList.contains("is-dir") ? "dir" : el?.dataset.kind;
  }

  function createWindow(o: { path: string; title: string; iconName: string; app: string; w: number; h: number }): Win {
    const tpl = document.getElementById("tpl-window") as HTMLTemplateElement;
    const el = tpl.content.firstElementChild!.cloneNode(true) as HTMLElement;
    el.className = `window app-${o.app}`;
    el.dataset.path = o.path;
    el.dataset.url = "";
    el.dataset.app = o.app;
    el.dataset.docTitle = o.title;
    el.querySelector(".window-title")!.textContent = o.title;
    el.querySelector(".window-icon")!.replaceChildren(icon(o.iconName, 15));
    layer.append(el);
    const win = register(el, { maximized: false });
    win.rect = clampRect({ ...win.rect, w: o.w, h: o.h });
    apply(win);
    if (!reduced()) {
      el.animate([{ opacity: 0, transform: "scale(0.97)" }, { opacity: 1, transform: "none" }], { duration: 140, easing: "ease-out" });
    }
    focus(win, "none");
    return win;
  }

  function appContext(win: Win): AppContext {
    return {
      body: win.el.querySelector<HTMLElement>(".window-body")!,
      // 이미지 앱에서 다음 사진으로 넘어가면 창이 가리키는 파일도 바뀐다
      setPath(path, title) {
        win.path = path;
        win.title = win.docTitle = title;
        win.el.dataset.path = path;
        win.el.dataset.docTitle = title;
        win.el.querySelector(".window-title")!.textContent = title;
        setDockLabel(win);
        if (win.el.classList.contains("is-focused")) syncLocation(win, "none");
      },
    };
  }

  function openClientApp(req: OpenRequest, kind: string) {
    const spec = CLIENT_APPS[kind];
    const url = req.url ?? urlOfPath.get(req.path);
    if (!url) return toast("열 수 없음", req.path);
    const size = Number(document.querySelector<HTMLElement>(`#explorer [data-path="${CSS.escape(req.path)}"]`)?.dataset.size) || undefined;
    const win = createWindow({ path: req.path, title: baseName(req.path), iconName: spec.icon, app: spec.app, w: spec.w, h: spec.h });
    const ctx = appContext(win);
    if (kind === "image") {
      // 같은 폴더의 이미지들을 ←→ 로 넘긴다
      const siblings = Array.from(document.querySelectorAll<HTMLElement>(`#explorer .is-file[data-kind="image"]:not([data-link])`))
        .filter((li) => dirName(li.dataset.path!) === dirName(req.path))
        .map((li) => ({ path: li.dataset.path!, url: li.dataset.url!, size: Number(li.dataset.size) || undefined }));
      const items = siblings.length ? siblings : [{ path: req.path, url, size }];
      mountImageViewer(ctx, items, items.findIndex((it) => it.path === req.path));
    } else if (kind === "pdf") {
      mountPdfViewer(ctx, { path: req.path, url, size });
    } else {
      mountTextViewer(ctx, { path: req.path, url, size });
    }
  }

  function openSettings() {
    const win = createWindow({ path: "app:settings", title: "설정", iconName: "settings", app: "settings", w: 860, h: 600 });
    mountSettings(win.el.querySelector<HTMLElement>(".window-body")!);
  }

  function openTerminal() {
    const win = createWindow({ path: "app:terminal", title: "터미널", iconName: "square-terminal", app: "terminal", w: 820, h: 500 });
    win.docTitle = "터미널";
    const term = mountTerminal(win.el.querySelector<HTMLElement>(".window-body")!, () => close(win));
    term.focus();
  }

  // ── 창 안쪽: Files 탐색, 문서 속 링크 ──
  function wireContent(win: Win) {
    const { el } = win;
    el.addEventListener("click", (e) => {
      const target = e.target as HTMLElement;
      const a = target.closest<HTMLAnchorElement>("a[href]");
      if (a?.hasAttribute("download")) return;
      const filesBtn = target.closest<HTMLButtonElement>("button[data-files]");

      const pic = target.closest<HTMLImageElement>(".editor-preview img[src^='/images/']");
      if (pic) {
        const path = pathOfUrl.get(new URL(pic.src).pathname);
        if (path) open({ path, url: new URL(pic.src).pathname, kind: "image" });
        return;
      }
      if (filesBtn) {
        const dir = filesBtn.dataset.files === "back" ? -1 : 1;
        const next = win.trail[win.at + dir];
        if (next) {
          win.at += dir;
          navigate(win, next, false);
        }
        return;
      }
      if (!a) return;
      const item = a.closest<HTMLElement>(".files-item");
      if (item) {
        e.preventDefault();
        selectItem(el, item);
        // 마우스는 더블클릭으로 열고, 터치·키보드(Enter)는 한 번에 연다
        if ((e as PointerEvent).pointerType && (e as PointerEvent).pointerType !== "mouse") openItem(win, a);
        else if (e.detail === 0) openItem(win, a);
        return;
      }
      const href = a.getAttribute("href")!;
      const url = new URL(href, location.href);
      if (url.origin !== location.origin) {
        a.target = "_blank";
        a.rel = "noopener";
        return;
      }
      const path = a.dataset.path ?? pathOfUrl.get(url.pathname);
      if (!path) return;
      e.preventDefault();
      if (el.dataset.app === "files" && urlOfPath.has(path) && isDirPath(path)) {
        pushTrail(win, { path, url: url.pathname });
      } else {
        open({ path, url: url.pathname });
      }
    });
    el.addEventListener("dblclick", (e) => {
      const a = (e.target as HTMLElement).closest<HTMLAnchorElement>(".files-item a");
      if (a) openItem(win, a);
    });
    el.addEventListener("keydown", (e) => {
      const item = (e.target as HTMLElement).closest<HTMLElement>(".files-item");
      if (!item) return;
      const items = Array.from(el.querySelectorAll<HTMLElement>(".files-item"));
      const i = items.indexOf(item);
      const cols = Math.max(1, Math.round(item.parentElement!.clientWidth / item.offsetWidth));
      const go = (j: number) => items[j]?.querySelector("a")?.focus();
      switch (e.key) {
        case "ArrowRight": go(i + 1); break;
        case "ArrowLeft": go(i - 1); break;
        case "ArrowDown": go(i + cols); break;
        case "ArrowUp": go(i - cols); break;
        case "Backspace": el.querySelector<HTMLElement>('[data-files="up"]')?.click(); break;
        default: return;
      }
      e.preventDefault();
    });
    el.addEventListener("focusin", (e) => {
      const item = (e.target as HTMLElement).closest<HTMLElement>(".files-item");
      if (item) selectItem(el, item);
    });
    updateTrailButtons(win);
  }

  const isDirPath = (path: string) =>
    !!document.querySelector(`#explorer .is-dir[data-path="${CSS.escape(path)}"]`);

  function selectItem(el: HTMLElement, item: HTMLElement) {
    el.querySelectorAll(".files-item[aria-selected=true]").forEach((x) => x.setAttribute("aria-selected", "false"));
    item.setAttribute("aria-selected", "true");
  }
  function openItem(win: Win, a: HTMLAnchorElement) {
    const path = a.dataset.path!;
    const url = a.getAttribute("href")!;
    if (isDirPath(path)) pushTrail(win, { path, url });
    else open({ path, url, kind: a.closest<HTMLElement>(".files-item")?.dataset.kind });
  }
  function pushTrail(win: Win, loc: { path: string; url: string }) {
    win.trail = win.trail.slice(0, win.at + 1);
    win.trail.push(loc);
    win.at = win.trail.length - 1;
    navigate(win, loc, true);
  }

  // Files 창이 다른 폴더로 이동: 그 폴더 페이지의 창 내용으로 바꿔 끼운다.
  async function navigate(win: Win, loc: { path: string; url: string }, push: boolean) {
    // 같은 폴더가 이미 다른 창으로 열려 있으면 그쪽으로
    const other = wins.find((w) => w !== win && w.path === loc.path);
    if (other) return focus(other, "push");
    let doc: Document;
    try {
      doc = await fetchPage(loc.url);
    } catch {
      return toast("열지 못했습니다", loc.url);
    }
    const src = doc.querySelector<HTMLElement>("#windows > .window");
    if (!src) return;
    win.el.querySelector(".window-body")!.replaceWith(document.importNode(src.querySelector(".window-body")!, true));
    const title = src.querySelector(".window-title")?.textContent ?? loc.path;
    win.el.querySelector(".window-title")!.textContent = title;
    win.title = title;
    win.docTitle = src.dataset.docTitle || title;
    win.el.dataset.docTitle = win.docTitle;
    win.path = loc.path;
    win.url = loc.url;
    win.el.dataset.path = loc.path;
    win.el.dataset.url = loc.url;
    setDockLabel(win);
    updateTrailButtons(win);
    initEditors(win.el);
    syncLocation(win, push ? "push" : "replace");
    win.el.querySelector<HTMLElement>(".files-item a")?.focus({ preventScroll: true });
  }
  function updateTrailButtons(win: Win) {
    const back = win.el.querySelector<HTMLButtonElement>('[data-files="back"]');
    const fwd = win.el.querySelector<HTMLButtonElement>('[data-files="forward"]');
    if (back) back.disabled = win.at <= 0;
    if (fwd) fwd.disabled = win.at >= win.trail.length - 1;
  }

  // ── 시작: 주소로 바로 들어온 창 ──
  for (const el of Array.from(layer.querySelectorAll<HTMLElement>(":scope > .window"))) {
    const win = register(el, { maximized: true });
    focus(win, "none");
    history.replaceState({ path: win.path, url: win.url }, "", location.href);
  }

  // 예전 Twinkle 주소 /twinkle/#2026-04-25-memorycraft → 그 노트를 연다
  const legacyHash = decodeURIComponent(location.hash.slice(1));
  const legacyTarget = location.pathname === "/twinkle/" ? (legacyTwinkleHashes as Record<string, string>)[legacyHash] : undefined;
  if (legacyTarget) explorerReady.then(() => {
    if (!pathOfUrl.has(legacyTarget)) return;
    history.replaceState(history.state, "", "/twinkle/");
    open({ path: pathOfUrl.get(legacyTarget)!, url: legacyTarget });
  });

  // ── 뒤로/앞으로 ──
  window.addEventListener("popstate", (e) => {
    const state = e.state as { path: string | null; url: string } | null;
    const path = state?.path ?? pathOfUrl.get(location.pathname);
    if (!path) {
      wins.filter((w) => !w.minimized).forEach(minimize);
      syncLocation(undefined, "none");
      return;
    }
    const win = wins.find((w) => w.path === path);
    if (win) return focus(win, "none");
    // 닫혔던 창 또는 Files 창이 지나온 폴더: 새로 연다
    open({ path, url: state?.url ?? location.pathname }, "none");
  });

  window.addEventListener("resize", () => wins.forEach((w) => ((w.rect = clampRect(w.rect)), apply(w))));
  window.addEventListener("shell:open", (e) => open((e as CustomEvent<OpenRequest>).detail));
  window.addEventListener("shell:show-desktop", showDesktop);

  // 내부 링크 미리 받아 두기: 마우스를 올리면 그 페이지를 캐시에
  document.addEventListener("pointerover", (e) => {
    const a = (e.target as HTMLElement).closest<HTMLAnchorElement>("#explorer a[href^='/'], .desk-icon a[href]:not([data-external]), .window a[href^='/']");
    if (a) fetchPage(new URL(a.href).pathname).catch(() => {});
  });

  return {
    open,
    focused,
    /** 보이는 창들 (개요 화면용), 앞에 있는 것부터 */
    visibleWindows: () =>
      wins.filter((w) => !w.minimized).sort((a, b) => +b.el.style.zIndex - +a.el.style.zIndex).map((w) => ({ el: w.el, title: w.title })),
    focusElement(el: HTMLElement) {
      const w = wins.find((x) => x.el === el);
      if (w) focus(w);
    },
  };
}
export type WindowManager = ReturnType<typeof initWindowManager>;
