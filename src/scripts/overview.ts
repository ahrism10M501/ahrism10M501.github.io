// 개요 (GNOME Activities): 열린 창을 한눈에 펼쳐 보고, 위쪽 검색칸에서 앱·파일·본문을 찾는다.
// 여는 법: 상단바 왼쪽 "ahrism", Ctrl+K, Super(Windows) 키 한 번.
import { openPath } from "./bus";
import { loadFs, loadText, type FsNode } from "./fsdata";
import { closeAllPopovers } from "./popover";
import { reducedMotion } from "./settings";
import { h, icon, baseName } from "./ui";
import type { WindowManager } from "./window-manager";

interface Result { group: string; title: string; sub?: string; iconName: string; run: () => void }

const APPS: { title: string; keywords: string; iconName: string; path: string }[] = [
  { title: "터미널", keywords: "terminal shell 터미널 명령 콘솔", iconName: "square-terminal", path: "app:terminal" },
  { title: "설정", keywords: "settings 설정 테마 theme 다크 라이트 배경", iconName: "settings", path: "app:settings" },
  { title: "파일 (홈)", keywords: "files home 파일 홈 폴더", iconName: "folder", path: "~" },
];
const FILE_ICON: Record<string, string> = {
  md: "file-text", ipynb: "notebook-text", twinkle: "sticky-note", pdf: "file", image: "image", code: "file-code", text: "file",
};

export function initOverview(wm: WindowManager) {
  const desktop = document.getElementById("desktop")!;
  const layer = document.getElementById("windows")!;
  let active = false;

  const input = h("input", { type: "search", class: "ov-input", placeholder: "앱, 파일, 글 내용 검색… (#태그)", "aria-label": "검색", autocomplete: "off", spellcheck: "false" });
  const results = h("div", { class: "ov-results", role: "listbox", "aria-label": "검색 결과" });
  const hint = h("p", { class: "ov-hint" }, "창을 누르면 그 창으로 · Esc 로 닫기");
  const captions = h("div", { class: "ov-captions", "aria-hidden": "true" });
  const overlay = h("div", { class: "overview", hidden: true },
    h("div", { class: "ov-top" }, h("label", { class: "ov-search" }, icon("search", 16), input)),
    results,
    hint,
    captions,
  );
  desktop.prepend(overlay);

  // ── 창 펼치기 ──
  let tiles: { el: HTMLElement; title: string }[] = [];
  function spread() {
    tiles = wm.visibleWindows();
    captions.replaceChildren();
    const box = layer.getBoundingClientRect();
    const top = 96, pad = 28;
    const W = box.width - pad * 2, H = box.height - top - pad;
    const n = tiles.length;
    hint.textContent = n ? "창을 누르면 그 창으로 · Esc 로 닫기" : "열린 창이 없어요 · 검색해서 열어 보세요";
    if (!n) return;
    const cols = Math.ceil(Math.sqrt(n * (W / H) / 1.4));
    const rows = Math.ceil(n / cols);
    const cw = W / cols, ch = H / rows;
    tiles.forEach(({ el, title }, i) => {
      const r = el.getBoundingClientRect();
      const s = Math.min((cw - 24) / r.width, (ch - 44) / r.height, 1);
      const col = i % cols, row = Math.floor(i / cols);
      // 마지막 줄은 가운데로
      const inRow = row === rows - 1 ? n - cols * (rows - 1) : cols;
      const offset = ((cols - inRow) * cw) / 2;
      const cx = box.left + pad + offset + col * cw + cw / 2;
      const cy = box.top + top + row * ch + (ch - 20) / 2;
      const x = cx - (r.width * s) / 2, y = cy - (r.height * s) / 2;
      el.style.transformOrigin = "0 0";
      el.style.transform = `translate(${x - r.left}px, ${y - r.top}px) scale(${s})`;
      el.classList.add("in-overview");
      const cap = h("span", { class: "ov-caption" }, title);
      cap.style.left = `${cx - box.left}px`;
      cap.style.top = `${y - box.top + r.height * s + 8}px`;
      captions.append(cap);
    });
  }
  function unspread() {
    for (const { el } of tiles) {
      el.style.transform = "";
      el.classList.remove("in-overview");
      if (!reducedMotion()) setTimeout(() => (el.style.transformOrigin = ""), 260);
      else el.style.transformOrigin = "";
    }
    tiles = [];
  }
  layer.addEventListener("click", (e) => {
    if (!active) return;
    const el = (e.target as HTMLElement).closest<HTMLElement>(".window");
    if (!el) return;
    e.preventDefault();
    e.stopPropagation();
    hide();
    wm.focusElement(el);
  }, true);

  // ── 검색 ──
  let found: Result[] = [];
  let sel = 0;
  let seq = 0;
  async function search(q: string) {
    const my = ++seq;
    const query = q.trim().toLowerCase();
    layer.classList.toggle("ov-searching", !!query);
    captions.hidden = !!query;
    hint.hidden = !!query;
    if (!query) {
      results.replaceChildren();
      found = [];
      return;
    }
    const out: Result[] = [];
    for (const a of APPS) {
      if (a.title.toLowerCase().includes(query) || a.keywords.includes(query)) {
        out.push({ group: "앱", title: a.title, iconName: a.iconName, run: () => openPath({ path: a.path, title: a.title }) });
      }
    }
    const fs = await loadFs().catch(() => null);
    if (my !== seq) return;
    // "#딥러닝": 태그 폴더와 그 태그가 붙은 글
    if (query.startsWith("#") && fs) {
      const tq = query.slice(1);
      const tagDirs = fs.children("~/tags").filter((d) => (d.lb ?? "").toLowerCase().includes(tq));
      for (const d of tagDirs.slice(0, 6)) {
        const n = fs.children(d.p).length;
        out.push({ group: "태그", title: `#${d.lb}`, sub: `글 ${n}개`, iconName: "tag", run: () => openPath({ path: d.p, url: d.u, kind: "dir", title: d.lb }) });
      }
      const tagged = fs.all.filter((n) => !n.lk && n.tg?.some((g) => g.toLowerCase().includes(tq)));
      tagged.sort((a, b) => (b.d ?? "").localeCompare(a.d ?? ""));
      for (const n of tagged.slice(0, 10)) {
        out.push({
          group: "글", title: n.ti ?? baseName(n.p), sub: (n.tg ?? []).map((g) => `#${g}`).join(" "), iconName: FILE_ICON[n.k ?? ""] ?? "file",
          run: () => openPath({ path: n.p, url: n.u, kind: n.k, title: n.ti }),
        });
      }
      render(out);
      return;
    }
    const fileHits: FsNode[] = [];
    if (fs) {
      for (const n of fs.all) {
        if (n.lk) continue; // 바로가기는 실제 파일로 한 번만
        const name = baseName(n.p).toLowerCase();
        if (name.includes(query) || n.ti?.toLowerCase().includes(query)) fileHits.push(n);
      }
      fileHits.sort((a, b) => Number(!!b.ti) - Number(!!a.ti) || (b.d ?? "").localeCompare(a.d ?? ""));
      for (const n of fileHits.slice(0, 8)) {
        out.push({
          group: "파일", title: n.ti ?? baseName(n.p), sub: n.p, iconName: n.t === "d" ? "folder" : (FILE_ICON[n.k ?? ""] ?? "file"),
          run: () => openPath({ path: n.p, url: n.u, kind: n.t === "d" ? "dir" : n.k, title: n.ti }),
        });
      }
    }
    render(out);
    // 본문은 처음 한 번 받아 온 뒤 찾는다
    const texts = await loadText().catch(() => null);
    if (my !== seq || !texts || !fs) return;
    const already = new Set(fileHits.map((n) => n.p));
    let count = 0;
    for (const [path, text] of Object.entries(texts)) {
      if (already.has(path) || count >= 6) continue;
      const i = text.toLowerCase().indexOf(query);
      if (i < 0) continue;
      const n = fs.get(path);
      if (!n) continue;
      count++;
      const s = Math.max(0, i - 24);
      const snippet = (s > 0 ? "…" : "") + text.slice(s, i + query.length + 40).replace(/\s+/g, " ").trim() + "…";
      out.push({
        group: "본문", title: n.ti ?? baseName(n.p), sub: snippet, iconName: FILE_ICON[n.k ?? ""] ?? "file",
        run: () => openPath({ path: n.p, url: n.u, kind: n.k, title: n.ti }),
      });
    }
    render(out);
  }
  function render(list: Result[]) {
    found = list;
    sel = Math.min(sel, Math.max(0, list.length - 1));
    if (!list.length) {
      results.replaceChildren(h("p", { class: "ov-empty" }, "찾는 게 없어요"));
      return;
    }
    const nodes: HTMLElement[] = [];
    let group = "";
    list.forEach((r, i) => {
      if (r.group !== group) {
        group = r.group;
        nodes.push(h("div", { class: "ov-group" }, group));
      }
      const b = h("button", { type: "button", class: "ov-item", role: "option", "aria-selected": String(i === sel), id: `ov-${i}` },
        h("span", { class: "ov-item-icon" }, icon(r.iconName, 18)),
        h("span", { class: "ov-item-text" }, h("span", { class: "ov-item-title" }, r.title), r.sub ? h("span", { class: "ov-item-sub" }, r.sub) : null),
      );
      b.addEventListener("click", () => choose(i));
      b.addEventListener("pointermove", () => select(i));
      nodes.push(b);
    });
    results.replaceChildren(...nodes);
    input.setAttribute("aria-activedescendant", `ov-${sel}`);
  }
  function select(i: number) {
    sel = i;
    results.querySelectorAll(".ov-item").forEach((b, j) => b.setAttribute("aria-selected", String(j === i)));
    results.querySelector(`#ov-${i}`)?.scrollIntoView({ block: "nearest" });
    input.setAttribute("aria-activedescendant", `ov-${i}`);
  }
  function choose(i: number) {
    const r = found[i];
    if (!r) return;
    hide();
    r.run();
  }
  input.addEventListener("input", () => {
    sel = 0;
    search(input.value);
  });
  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") select(Math.min(found.length - 1, sel + 1));
    else if (e.key === "ArrowUp") select(Math.max(0, sel - 1));
    else if (e.key === "Enter") choose(sel);
    else return;
    e.preventDefault();
  });

  // ── 열고 닫기 ──
  function show() {
    if (active) return;
    active = true;
    closeAllPopovers();
    overlay.hidden = false;
    document.body.classList.add("overview-open");
    layer.classList.add("overview-mode");
    input.value = "";
    search("");
    spread();
    input.focus({ preventScroll: true });
  }
  function hide() {
    if (!active) return;
    active = false;
    overlay.hidden = true;
    document.body.classList.remove("overview-open");
    layer.classList.remove("overview-mode", "ov-searching");
    unspread();
  }
  const toggle = () => (active ? hide() : show());

  document.querySelectorAll<HTMLElement>('[data-action="overview"]').forEach((b) => b.addEventListener("click", toggle));
  overlay.addEventListener("pointerdown", (e) => {
    // 빈 곳을 누르면 닫힌다 (검색칸·결과는 제외)
    if (e.target === overlay || (e.target as HTMLElement).classList.contains("ov-captions")) hide();
  });
  let superAlone = false;
  window.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      toggle();
    } else if (e.key === "Escape" && active) {
      e.preventDefault();
      hide();
    }
    superAlone = e.key === "Meta";
  });
  window.addEventListener("keyup", (e) => {
    if (e.key === "Meta" && superAlone) toggle();
    superAlone = false;
  });
  window.addEventListener("resize", () => active && spread());
  window.addEventListener("shell:open", () => active && hide());
}
