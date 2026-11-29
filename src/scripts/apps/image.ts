// Image 앱 (GNOME Image Viewer 느낌): 화면 맞춤/100%, 휠 확대, 끌어서 이동, ←→ 같은 폴더 이미지.
import { h, humanSize, icon, toolButton, baseName } from "../ui";

export interface ImageItem { path: string; url: string; size?: number }
export interface AppContext {
  body: HTMLElement;
  setPath(path: string, title: string): void;
}

const MIN = 0.05;
const MAX = 16;

export function mountImageViewer(ctx: AppContext, items: ImageItem[], start: number) {
  let index = Math.max(0, start);
  let scale = 1;
  let fit = true;
  let tx = 0, ty = 0;

  const img = h("img", { class: "iv-img", alt: "", draggable: "false" });
  const stage = h("div", { class: "iv-stage", tabindex: "0", "aria-label": "이미지" }, img);
  const zoomLabel = h("span", { class: "iv-zoom" }, "100%");
  const info = h("span", {}, "");
  const counter = h("span", {}, "");
  const open = h("a", { class: "tool-btn", target: "_blank", rel: "noopener", title: "원본 열기", "aria-label": "원본 열기" }, icon("external-link", 15));
  const bar = h("div", { class: "app-toolbar" },
    toolButton("chevron-left", "이전 이미지 (←)", "prev"),
    toolButton("chevron-right", "다음 이미지 (→)", "next"),
    h("span", { class: "tool-sep" }),
    toolButton("zoom-out", "축소 (-)", "out"),
    zoomLabel,
    toolButton("zoom-in", "확대 (+)", "in"),
    toolButton("scan", "화면에 맞춤 (0)", "fit"),
    toolButton("ratio", "실제 크기 (1)", "actual"),
    h("span", { class: "tool-spacer" }),
    open,
  );
  const status = h("footer", { class: "editor-status" }, info, counter);
  ctx.body.replaceChildren(h("div", { class: "iv" }, bar, stage, status));

  const apply = () => {
    img.style.transform = `translate(-50%, -50%) translate(${tx}px, ${ty}px) scale(${scale})`;
    zoomLabel.textContent = `${Math.round(scale * 100)}%`;
  };
  const fitScale = () => {
    if (!img.naturalWidth) return 1;
    const r = stage.getBoundingClientRect();
    return Math.min((r.width - 32) / img.naturalWidth, (r.height - 32) / img.naturalHeight, 1);
  };
  const doFit = () => {
    fit = true;
    scale = fitScale();
    tx = ty = 0;
    apply();
  };
  const zoomAt = (factor: number, cx = 0, cy = 0) => {
    const next = Math.min(MAX, Math.max(MIN, scale * factor));
    // 커서 아래 점이 그대로 있도록 이동량 보정 (cx, cy 는 가운데 기준 좌표)
    tx = cx - ((cx - tx) * next) / scale;
    ty = cy - ((cy - ty) * next) / scale;
    scale = next;
    fit = false;
    apply();
  };

  const load = () => {
    const it = items[index];
    img.src = it.url;
    open.href = it.url;
    counter.textContent = items.length > 1 ? `${index + 1} / ${items.length}` : "";
    info.textContent = "불러오는 중…";
    ctx.setPath(it.path, baseName(it.path));
    img.decode().then(() => {
      info.textContent = `${img.naturalWidth} × ${img.naturalHeight} · ${humanSize(it.size)}`;
      doFit();
    }).catch(() => (info.textContent = "이미지를 불러오지 못했습니다"));
  };
  const step = (d: number) => {
    if (items.length < 2) return;
    index = (index + d + items.length) % items.length;
    load();
  };

  bar.addEventListener("click", (e) => {
    const act = (e.target as HTMLElement).closest<HTMLElement>("[data-act]")?.dataset.act;
    if (act === "prev") step(-1);
    if (act === "next") step(1);
    if (act === "in") zoomAt(1.25);
    if (act === "out") zoomAt(0.8);
    if (act === "fit") doFit();
    if (act === "actual") { scale = 1; tx = ty = 0; fit = false; apply(); }
  });
  stage.addEventListener("wheel", (e) => {
    e.preventDefault();
    const r = stage.getBoundingClientRect();
    zoomAt(e.deltaY < 0 ? 1.15 : 1 / 1.15, e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2);
  }, { passive: false });
  stage.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    stage.setPointerCapture(e.pointerId);
    const sx = e.clientX - tx, sy = e.clientY - ty;
    stage.classList.add("is-panning");
    const move = (ev: PointerEvent) => { tx = ev.clientX - sx; ty = ev.clientY - sy; fit = false; apply(); };
    const up = () => {
      stage.classList.remove("is-panning");
      stage.removeEventListener("pointermove", move);
      stage.removeEventListener("pointerup", up);
    };
    stage.addEventListener("pointermove", move);
    stage.addEventListener("pointerup", up);
  });
  stage.addEventListener("dblclick", () => (fit ? zoomAt(2) : doFit()));
  ctx.body.addEventListener("keydown", (e) => {
    const map: Record<string, () => void> = {
      ArrowLeft: () => step(-1), ArrowRight: () => step(1),
      "+": () => zoomAt(1.25), "=": () => zoomAt(1.25), "-": () => zoomAt(0.8),
      "0": doFit, "1": () => { scale = 1; tx = ty = 0; fit = false; apply(); },
    };
    const fn = map[e.key];
    if (fn && !e.altKey && !e.ctrlKey && !e.metaKey) { fn(); e.preventDefault(); }
  });
  new ResizeObserver(() => fit && doFit()).observe(stage);
  load();
  stage.focus({ preventScroll: true });
}
