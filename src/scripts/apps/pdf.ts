// PDF 앱 (Okular 느낌): 왼쪽 쪽 썸네일, 가운데 연속 스크롤, 폭 맞춤·확대·축소, 쪽 번호 이동.
// pdf.js는 PDF를 처음 열 때만 불러온다.
import { isNarrow } from "../bus";
import { h, humanSize, icon, toolButton } from "../ui";
import type { AppContext } from "./image";

type PDFDoc = import("pdfjs-dist").PDFDocumentProxy;

let pdfjsPromise: Promise<typeof import("pdfjs-dist")> | undefined;
function loadPdfjs() {
  pdfjsPromise ??= (async () => {
    const pdfjs = await import("pdfjs-dist");
    pdfjs.GlobalWorkerOptions.workerSrc = (await import("pdfjs-dist/build/pdf.worker.min.mjs?url")).default;
    return pdfjs;
  })();
  return pdfjsPromise;
}

export async function mountPdfViewer(ctx: AppContext, file: { path: string; url: string; size?: number }) {
  const name = file.path.slice(file.path.lastIndexOf("/") + 1);
  const pageInput = h("input", { class: "pv-page", type: "number", min: "1", value: "1", "aria-label": "쪽 번호" });
  const pageTotal = h("span", { class: "pv-total" }, "/ –");
  const zoomLabel = h("span", { class: "iv-zoom" }, "폭 맞춤");
  const dl = h("a", { class: "tool-btn", href: file.url, download: name, title: "내려받기", "aria-label": "내려받기" }, icon("download", 15));
  const sidebar = toolButton("panel-left", "쪽 목록", "sidebar");
  const bar = h("div", { class: "app-toolbar" },
    sidebar,
    h("span", { class: "tool-sep" }),
    pageInput, pageTotal,
    h("span", { class: "tool-sep" }),
    toolButton("zoom-out", "축소", "out"), zoomLabel, toolButton("zoom-in", "확대", "in"),
    toolButton("scan", "폭 맞춤", "fit"),
    h("span", { class: "tool-spacer" }), dl,
  );
  const thumbs = h("nav", { class: "pv-thumbs", "aria-label": "쪽 목록" });
  const pages = h("div", { class: "pv-pages", tabindex: "0", "aria-label": name });
  const status = h("footer", { class: "editor-status" }, h("span", {}, "PDF"), h("span", {}, humanSize(file.size)));
  const root = h("div", { class: "pv" }, bar, h("div", { class: "pv-main" }, thumbs, pages), status);
  const showThumbnails = (show: boolean) => {
    thumbs.hidden = !show;
    sidebar.setAttribute("aria-expanded", String(show));
  };
  showThumbnails(!isNarrow());
  sidebar.addEventListener("click", () => showThumbnails(thumbs.hasAttribute("hidden")));
  ctx.body.replaceChildren(root);
  pages.append(h("p", { class: "pv-loading" }, "PDF 여는 중…"));

  let doc: PDFDoc;
  try {
    const pdfjs = await loadPdfjs();
    doc = await pdfjs.getDocument({ url: file.url }).promise;
  } catch {
    pages.replaceChildren(h("p", { class: "pv-loading" }, "PDF를 열지 못했습니다"));
    return;
  }
  pages.replaceChildren();
  pageTotal.textContent = `/ ${doc.numPages}`;
  pageInput.max = String(doc.numPages);
  status.append(h("span", {}, `${doc.numPages}쪽`));

  const first = await doc.getPage(1);
  const base = first.getViewport({ scale: 1 });
  let scale = 0; // 0 = 폭 맞춤
  const effective = () => (scale || Math.max(0.2, (pages.clientWidth - 48) / base.width));
  const dpr = () => Math.min(window.devicePixelRatio || 1, 2);

  // 각 쪽 자리: 보일 때만 그린다
  const slots = Array.from({ length: doc.numPages }, (_, i) => {
    const canvas = h("canvas", { "aria-label": `${i + 1}쪽` });
    const slot = h("div", { class: "pv-slot", "data-page": String(i + 1) }, canvas);
    pages.append(slot);
    return { slot, canvas, drawn: 0 };
  });
  const thumbSlots = Array.from({ length: doc.numPages }, (_, i) => {
    const canvas = h("canvas", {});
    const btn = h("button", { type: "button", class: "pv-thumb", "data-page": String(i + 1), "aria-label": `${i + 1}쪽으로` }, canvas, h("span", {}, String(i + 1)));
    thumbs.append(btn);
    return { btn, canvas, drawn: false };
  });

  const layout = () => {
    const s = effective();
    zoomLabel.textContent = scale ? `${Math.round(s * 100)}%` : "폭 맞춤";
    for (const p of slots) {
      p.slot.style.width = `${base.width * s}px`;
      p.slot.style.height = `${base.height * s}px`;
    }
  };
  const draw = async (i: number) => {
    const p = slots[i];
    const s = effective();
    if (p.drawn === s) return;
    p.drawn = s;
    const page = await doc.getPage(i + 1);
    const vp = page.getViewport({ scale: s * dpr() });
    p.canvas.width = vp.width;
    p.canvas.height = vp.height;
    await page.render({ canvas: p.canvas, viewport: vp }).promise;
  };
  const drawThumb = async (i: number) => {
    const t = thumbSlots[i];
    if (t.drawn) return;
    t.drawn = true;
    const page = await doc.getPage(i + 1);
    const vp = page.getViewport({ scale: (120 / base.width) * dpr() });
    t.canvas.width = vp.width;
    t.canvas.height = vp.height;
    await page.render({ canvas: t.canvas, viewport: vp }).promise;
  };

  const visible = new Set<number>();
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      const i = Number((e.target as HTMLElement).dataset.page) - 1;
      if (e.isIntersecting) { visible.add(i); draw(i); } else visible.delete(i);
    }
    const current = Math.min(...visible) + 1;
    if (Number.isFinite(current)) {
      pageInput.value = String(current);
      thumbSlots.forEach((t, j) => t.btn.classList.toggle("is-current", j === current - 1));
    }
  }, { root: pages, rootMargin: "200px 0px" });
  slots.forEach((p) => io.observe(p.slot));
  const tio = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) drawThumb(Number((e.target as HTMLElement).dataset.page) - 1);
  }, { root: thumbs });
  thumbSlots.forEach((t) => tio.observe(t.btn));

  const goTo = (n: number) => slots[Math.min(doc.numPages, Math.max(1, n)) - 1].slot.scrollIntoView({ block: "start" });
  const rezoom = (next: number) => {
    const ratio = pages.scrollTop / Math.max(1, pages.scrollHeight);
    scale = next;
    layout();
    pages.scrollTop = ratio * pages.scrollHeight;
    visible.forEach(draw);
  };

  bar.addEventListener("click", (e) => {
    const act = (e.target as HTMLElement).closest<HTMLElement>("[data-act]")?.dataset.act;
    if (act === "in") rezoom(Math.min(5, effective() * 1.2));
    if (act === "out") rezoom(Math.max(0.2, effective() / 1.2));
    if (act === "fit") rezoom(0);
  });
  thumbs.addEventListener("click", (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>("[data-page]");
    if (b) goTo(Number(b.dataset.page));
  });
  pageInput.addEventListener("change", () => goTo(Number(pageInput.value)));
  new ResizeObserver(() => {
    if (scale) return;
    layout();
    visible.forEach(draw);
  }).observe(pages);
  layout();
}
