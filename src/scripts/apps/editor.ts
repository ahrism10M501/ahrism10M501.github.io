// Editor 앱: Source / Split / Preview 전환, Split에서 두 칸 스크롤 맞추기.
// 창이 좁으면(760px 미만) Split이라도 미리보기만 보인다.
const LABEL: Record<string, string> = { source: "Source", split: "Split", preview: "Preview" };
const NARROW = 760;

export function initEditors(root: HTMLElement) {
  root.querySelectorAll<HTMLElement>(".editor:not([data-ready])").forEach(initEditor);
}

function initEditor(ed: HTMLElement) {
  ed.dataset.ready = "1";
  const src = ed.querySelector<HTMLElement>(".editor-source")!;
  const prev = ed.querySelector<HTMLElement>(".editor-preview")!;
  const status = ed.querySelector<HTMLElement>(".editor-status-mode")!;
  const buttons = Array.from(ed.querySelectorAll<HTMLButtonElement>(".editor-modes [data-mode]"));

  const render = () => {
    const mode = ed.dataset.mode!;
    const narrow = ed.classList.contains("is-narrow");
    status.textContent = mode === "split" && narrow ? "Split (좁은 창: 미리보기만)" : LABEL[mode];
  };
  const setMode = (mode: string) => {
    ed.dataset.mode = mode;
    ed.classList.remove("mode-source", "mode-split", "mode-preview");
    ed.classList.add(`mode-${mode}`);
    buttons.forEach((b) => b.setAttribute("aria-checked", String(b.dataset.mode === mode)));
    render();
  };
  buttons.forEach((b) => b.addEventListener("click", () => setMode(b.dataset.mode!)));
  // 라디오 그룹 화살표 이동
  ed.querySelector(".editor-modes")!.addEventListener("keydown", (e) => {
    const k = (e as KeyboardEvent).key;
    if (k !== "ArrowLeft" && k !== "ArrowRight") return;
    const i = buttons.findIndex((b) => b.dataset.mode === ed.dataset.mode);
    const next = buttons[(i + (k === "ArrowRight" ? 1 : buttons.length - 1)) % buttons.length];
    setMode(next.dataset.mode!);
    next.focus();
    e.preventDefault();
  });

  new ResizeObserver(() => {
    ed.classList.toggle("is-narrow", ed.clientWidth < NARROW);
    render();
  }).observe(ed);

  // 스크롤 맞추기: 비율로. 한쪽을 움직이는 동안 반대쪽 이벤트는 무시한다.
  let driver: HTMLElement | null = null;
  let release = 0;
  const sync = (from: HTMLElement, to: HTMLElement) => () => {
    if (ed.dataset.mode !== "split" || (driver && driver !== from)) return;
    driver = from;
    const max = from.scrollHeight - from.clientHeight;
    const ratio = max > 0 ? from.scrollTop / max : 0;
    to.scrollTop = ratio * (to.scrollHeight - to.clientHeight);
    clearTimeout(release);
    release = window.setTimeout(() => (driver = null), 80);
  };
  src.addEventListener("scroll", sync(src, prev), { passive: true });
  prev.addEventListener("scroll", sync(prev, src), { passive: true });

  setMode(ed.dataset.mode || "split");
}
