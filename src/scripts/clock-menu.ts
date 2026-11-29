// 시계 메뉴 (상단바 가운데): 왼쪽은 알림(지난 방문 뒤로 새로 올라온 글), 오른쪽은 달력과 방문자 수.
// "지난 방문"은 이 브라우저의 localStorage 에만 있다. 기기·브라우저마다 따로 기억한다.
import { openPath, store, toast } from "./bus";
import { loadFs, type FsNode } from "./fsdata";
import { bindPopover, type Popover } from "./popover";
import { getSettings } from "./settings";
import { visits } from "./stats";
import { h, icon } from "./ui";

const SEEN_KEY = "seen"; // 지난번까지 본 콘텐츠 경로들
const NOTES_KEY = "notes"; // 아직 안 지운 알림

const KIND: Record<string, { label: string; icon: string }> = {
  posts: { label: "새 글", icon: "file-text" },
  twinkle: { label: "새 Twinkle", icon: "sticky-note" },
  projects: { label: "새 프로젝트", icon: "rocket" },
};
const section = (n: FsNode) => n.p.split("/")[1];
const isContent = (n: FsNode) =>
  n.t === "f" && !n.lk && !!KIND[section(n)] && (n.k === "md" || n.k === "ipynb" || n.k === "twinkle");

const dayFmt = new Intl.DateTimeFormat("ko-KR", { month: "long", day: "numeric", weekday: "short" });
const monthFmt = new Intl.DateTimeFormat("ko-KR", { year: "numeric", month: "long" });
const ymd = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export async function initClockMenu() {
  const button = document.getElementById("clock-btn");
  const panel = document.getElementById("clock-menu");
  const badge = document.getElementById("clock-badge");
  if (!button || !panel || !badge) return;

  const fs = await loadFs().catch(() => null);
  if (!fs) return;
  const content = fs.all.filter(isContent);
  const byPath = new Map(content.map((n) => [n.p, n]));

  // ── 지난 방문과 비교 ──
  const seen = store.get<string[] | null>(SEEN_KEY, null);
  let notes = store.get<string[]>(NOTES_KEY, []).filter((p) => byPath.has(p));
  const firstVisit = seen === null;
  const fresh = firstVisit ? [] : content.filter((n) => !seen.includes(n.p)).map((n) => n.p);
  notes = [...new Set([...fresh, ...notes])];
  store.set(SEEN_KEY, content.map((n) => n.p));
  const saveNotes = () => {
    store.set(NOTES_KEY, notes);
    badge.hidden = notes.length === 0;
  };
  saveNotes();

  // ── 알림 목록 ──
  const list = h("ul", { class: "notes", "aria-label": "알림" });
  const recentTitle = h("div", { class: "menu-title" }, "최근 글");
  const recent = h("ul", { class: "notes notes-recent" });
  const clearBtn = h("button", { type: "button", class: "link-btn" }, "모두 지우기");
  clearBtn.addEventListener("click", () => {
    notes = [];
    saveNotes();
    renderNotes();
  });

  const item = (n: FsNode, removable: boolean) => {
    const kind = KIND[section(n)];
    const li = h("li", {});
    const open = h("button", { type: "button", class: "note" },
      h("span", { class: `note-icon sec-${section(n)}` }, icon(kind.icon, 16)),
      h("span", { class: "note-text" },
        h("span", { class: "note-kind" }, removable ? kind.label : (n.d ? dayFmt.format(new Date(n.d)) : "")),
        h("span", { class: "note-title" }, n.ti ?? n.p.split("/").pop()!),
      ),
    );
    open.addEventListener("click", () => {
      popover.hide();
      openPath({ path: n.p, url: n.u, kind: n.k, title: n.ti });
      if (removable) {
        notes = notes.filter((p) => p !== n.p);
        saveNotes();
        renderNotes();
      }
    });
    li.append(open);
    if (removable) {
      const x = h("button", { type: "button", class: "note-dismiss", "aria-label": "알림 지우기", title: "지우기" }, icon("x", 14));
      x.addEventListener("click", () => {
        notes = notes.filter((p) => p !== n.p);
        saveNotes();
        renderNotes();
      });
      li.append(x);
    }
    return li;
  };
  const byDateDesc = (a: FsNode, b: FsNode) => (b.d ?? "").localeCompare(a.d ?? "");
  function renderNotes() {
    const items = notes.map((p) => byPath.get(p)!).sort(byDateDesc);
    list.replaceChildren(...(items.length ? items.map((n) => item(n, true)) : [h("li", { class: "notes-empty" }, icon("bell", 28), h("span", {}, "새 알림 없음"))]));
    clearBtn.hidden = items.length === 0;
    recent.replaceChildren(...content.slice().sort(byDateDesc).slice(0, 4).map((n) => item(n, false)));
  }

  // ── 달력 ──
  const posted = new Map<string, FsNode[]>();
  for (const n of content) if (n.d) (posted.get(n.d) ?? posted.set(n.d, []).get(n.d)!).push(n);
  const today = new Date();
  let view = new Date(today.getFullYear(), today.getMonth(), 1);
  let picked: string | null = null;
  const calTitle = h("span", { class: "cal-title" });
  const grid = h("div", { class: "cal-grid", role: "grid" });
  const dayList = h("ul", { class: "notes cal-day" });
  const nav = (d: number) => {
    view = new Date(view.getFullYear(), view.getMonth() + d, 1);
    renderCal();
  };
  const prev = h("button", { type: "button", class: "tool-btn", "aria-label": "이전 달" }, icon("chevron-left", 16));
  const next = h("button", { type: "button", class: "tool-btn", "aria-label": "다음 달" }, icon("chevron-right", 16));
  const todayBtn = h("button", { type: "button", class: "link-btn" }, "오늘");
  prev.addEventListener("click", () => nav(-1));
  next.addEventListener("click", () => nav(1));
  todayBtn.addEventListener("click", () => {
    view = new Date(today.getFullYear(), today.getMonth(), 1);
    picked = null;
    renderCal();
  });
  function renderCal() {
    calTitle.textContent = monthFmt.format(view);
    const cells: HTMLElement[] = ["일", "월", "화", "수", "목", "금", "토"].map((d) => h("span", { class: "cal-wd", role: "columnheader" }, d));
    const first = new Date(view);
    first.setDate(1 - first.getDay());
    for (let i = 0; i < 42; i++) {
      const d = new Date(first.getFullYear(), first.getMonth(), first.getDate() + i);
      const key = ymd(d);
      const has = posted.get(key);
      const cls = ["cal-day-cell", d.getMonth() !== view.getMonth() ? "is-other" : "", key === ymd(today) ? "is-today" : "", key === picked ? "is-picked" : ""].join(" ");
      const label = `${d.getMonth() + 1}월 ${d.getDate()}일${has ? `, 글 ${has.length}개` : ""}`;
      const cell = has
        ? h("button", { type: "button", class: cls, "aria-label": label, title: has.map((n) => n.ti).join("\n") })
        : h("span", { class: cls, "aria-label": label });
      cell.append(h("span", {}, String(d.getDate())));
      if (has) {
        const dots = h("span", { class: "cal-dots", "aria-hidden": "true" });
        for (const sec of new Set(has.map(section))) dots.append(h("span", { class: `cal-dot sec-${sec}` }));
        cell.append(dots);
        cell.addEventListener("click", () => {
          picked = picked === key ? null : key;
          renderCal();
        });
      }
      cells.push(cell);
    }
    grid.replaceChildren(...cells);
    dayList.replaceChildren(...(picked ? (posted.get(picked) ?? []).map((n) => item(n, false)) : []));
  }

  // ── 방문자 ──
  const statTotal = h("strong", {});
  const statWeek = h("strong", {});
  const stats = h("div", { class: "menu-stats", hidden: true },
    icon("chart-column", 15),
    h("span", {}, "방문자 ", statTotal),
    h("span", { class: "menu-stats-sep" }, "·"),
    h("span", {}, "최근 7일 ", statWeek),
  );
  const loadStats = async () => {
    const [all, week] = await Promise.all([visits("TOTAL"), visits("TOTAL", "week")]);
    if (all === null) return;
    statTotal.textContent = `${all.toLocaleString("ko-KR")}명`;
    statWeek.textContent = week === null ? "-" : `${week.toLocaleString("ko-KR")}명`;
    stats.hidden = false;
  };

  panel.append(
    h("section", { class: "menu-notes" },
      h("div", { class: "menu-head" }, h("span", { class: "menu-title" }, "알림"), clearBtn),
      list,
      recentTitle,
      recent,
    ),
    h("section", { class: "menu-cal" },
      h("div", { class: "menu-today" }, h("span", { class: "menu-weekday" }, new Intl.DateTimeFormat("ko-KR", { weekday: "long" }).format(today)), h("span", { class: "menu-date" }, new Intl.DateTimeFormat("ko-KR", { year: "numeric", month: "long", day: "numeric" }).format(today))),
      h("div", { class: "cal-head" }, prev, calTitle, next, todayBtn),
      grid,
      dayList,
      stats,
    ),
  );

  const popover: Popover = bindPopover(button, panel, () => {
    renderNotes();
    renderCal();
    loadStats();
  });

  // ── 배너 ──
  if (getSettings().dnd) return;
  if (firstVisit) {
    toast("처음 오셨네요 👋", "폴더를 더블클릭하거나, 독의 터미널에서 help 를 쳐 보세요", 5000);
  } else if (fresh.length) {
    const first = byPath.get(fresh[0])!;
    toast(fresh.length === 1 ? `${KIND[section(first)].label}: ${first.ti}` : `지난 방문 뒤로 새 글 ${fresh.length}개`, "눌러서 보기", 6000, () => popover.show());
  }
}
