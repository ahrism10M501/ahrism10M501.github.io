// 데스크톱 아이콘: 한 번 클릭은 선택, 두 번 클릭(터치는 한 번)·Enter는 열기, 끌어서 옮기기.
// 위치는 격자 칸(col,row)으로 저장해서 창 크기가 바뀌어도 어긋나지 않는다.
import { isNarrow, openPath, store } from "./bus";

const CELL_W = 100;
const CELL_H = 108;
const ORIGIN = 12;
const DRAG_THRESHOLD = 5;

type Cell = { col: number; row: number };

export function initDesktopIcons() {
  const desktop = document.getElementById("desktop");
  if (!desktop) return;
  const icons = Array.from(desktop.querySelectorAll<HTMLLIElement>(".desk-icon"));
  const saved = store.get<Record<string, Cell>>("desktop:icons", {});

  const rows = () => Math.max(1, Math.floor((desktop.clientHeight - ORIGIN) / CELL_H));
  const cols = () => Math.max(1, Math.floor((desktop.clientWidth - ORIGIN) / CELL_W));
  const cells = new Map<HTMLLIElement, Cell>();

  // 저장된 칸 → 없으면 왼쪽 위부터 세로로 채운다.
  const layout = () => {
    cells.clear();
    const taken = new Set<string>();
    const key = (c: Cell) => `${c.col},${c.row}`;
    const clamp = (c: Cell): Cell => ({
      col: Math.min(Math.max(0, c.col), cols() - 1),
      row: Math.min(Math.max(0, c.row), rows() - 1),
    });
    const pending: HTMLLIElement[] = [];
    for (const el of icons) {
      const s = saved[el.dataset.icon!];
      const c = s && clamp(s);
      if (c && !taken.has(key(c))) {
        cells.set(el, c);
        taken.add(key(c));
      } else pending.push(el);
    }
    let n = 0;
    for (const el of pending) {
      let c: Cell;
      do {
        c = { col: Math.floor(n / rows()), row: n % rows() };
        n++;
      } while (taken.has(key(c)));
      cells.set(el, c);
      taken.add(key(c));
    }
    for (const [el, c] of cells) place(el, c);
  };
  const place = (el: HTMLElement, c: Cell) => {
    el.style.setProperty("--x", `${ORIGIN + c.col * CELL_W}px`);
    el.style.setProperty("--y", `${ORIGIN + c.row * CELL_H}px`);
  };
  layout();
  window.addEventListener("resize", layout);

  // ── 선택 ──
  const select = (el: HTMLLIElement | null) => {
    icons.forEach((x) => x.classList.toggle("is-selected", x === el));
  };
  desktop.addEventListener("pointerdown", (e) => {
    if (!(e.target as HTMLElement).closest(".desk-icon, .window")) select(null);
  });
  window.addEventListener("shell:show-desktop", () => select(null));

  const open = (el: HTMLLIElement) => {
    const a = el.querySelector("a")!;
    if (a.hasAttribute("data-external")) window.open(a.href, "_blank", "noopener");
    else openPath({ path: a.dataset.open!, url: a.getAttribute("href") ?? undefined, title: a.textContent?.trim() });
  };

  for (const el of icons) {
    const a = el.querySelector("a")!;
    a.addEventListener("click", (e) => e.preventDefault());
    a.addEventListener("dblclick", (e) => {
      e.preventDefault();
      open(el);
    });
    a.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        open(el);
      }
    });
    a.addEventListener("focus", () => select(el));

    // ── 끌기 ──
    el.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      select(el);
      const touch = e.pointerType !== "mouse";
      const startX = e.clientX;
      const startY = e.clientY;
      let dragging = false;
      const rect = desktop.getBoundingClientRect();
      const offX = e.clientX - el.offsetLeft - rect.left;
      const offY = e.clientY - el.offsetTop - rect.top;

      const move = (ev: PointerEvent) => {
        if (isNarrow()) return;
        if (!dragging && Math.hypot(ev.clientX - startX, ev.clientY - startY) < DRAG_THRESHOLD) return;
        if (!dragging) {
          dragging = true;
          el.classList.add("is-dragging");
        }
        el.style.setProperty("--x", `${ev.clientX - rect.left - offX}px`);
        el.style.setProperty("--y", `${ev.clientY - rect.top - offY}px`);
      };
      const up = (ev: PointerEvent) => {
        window.removeEventListener("pointermove", move);
        window.removeEventListener("pointerup", up);
        window.removeEventListener("pointercancel", up);
        if (!dragging) {
          if (touch && ev.type === "pointerup") open(el); // 터치는 한 번 탭으로 연다
          return;
        }
        el.classList.remove("is-dragging");
        const target = {
          col: Math.round((ev.clientX - rect.left - offX - ORIGIN) / CELL_W),
          row: Math.round((ev.clientY - rect.top - offY - ORIGIN) / CELL_H),
        };
        drop(el, target);
      };
      // 아이콘 밖으로 빠르게 끌어도 놓치지 않게 window에서 받는다
      window.addEventListener("pointermove", move);
      window.addEventListener("pointerup", up);
      window.addEventListener("pointercancel", up);
    });
  }

  // 놓은 칸에 다른 아이콘이 있으면 서로 자리를 바꾼다.
  const drop = (el: HTMLLIElement, target: Cell) => {
    const c = {
      col: Math.min(Math.max(0, target.col), cols() - 1),
      row: Math.min(Math.max(0, target.row), rows() - 1),
    };
    const from = cells.get(el)!;
    for (const [other, oc] of cells) {
      if (other !== el && oc.col === c.col && oc.row === c.row) {
        cells.set(other, from);
        saved[other.dataset.icon!] = from;
        place(other, from);
      }
    }
    cells.set(el, c);
    saved[el.dataset.icon!] = c;
    place(el, c);
    store.set("desktop:icons", saved);
  };
}
