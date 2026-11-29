// 브라우저에서 만드는 창(이미지·PDF·텍스트·터미널)이 쓰는 작은 도구들.

/** Desktop 레이아웃의 <template id="tpl-icons"> 에 미리 그려 둔 Lucide 아이콘을 복제한다. */
export function icon(name: string, size = 15): SVGElement {
  const tpl = document.getElementById("tpl-icons") as HTMLTemplateElement | null;
  const src = tpl?.content.querySelector(`[data-icon="${name}"] svg`) ?? tpl?.content.querySelector('[data-icon="file"] svg');
  const svg = src!.cloneNode(true) as SVGElement;
  svg.setAttribute("width", String(size));
  svg.setAttribute("height", String(size));
  return svg;
}

export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attrs: Record<string, string | boolean | undefined> = {},
  ...children: (Node | string | null | undefined)[]
): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === false) continue;
    if (k === "class") el.className = String(v);
    else el.setAttribute(k, v === true ? "" : v);
  }
  for (const c of children) if (c != null) el.append(c);
  return el;
}

export function toolButton(iconName: string, label: string, action: string): HTMLButtonElement {
  const b = h("button", { type: "button", class: "tool-btn", "aria-label": label, title: label, "data-act": action });
  b.append(icon(iconName, 16));
  return b;
}

export const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export function humanSize(n: number | undefined): string {
  if (n === undefined) return "-";
  const units = ["B", "K", "M", "G"];
  let i = 0;
  let v = n;
  while (v >= 1024 && i < units.length - 1) {
    v /= 1024;
    i++;
  }
  return i === 0 ? `${v}${units[i]}` : `${v < 10 ? v.toFixed(1) : Math.round(v)}${units[i]}`;
}

export const baseName = (p: string) => p.slice(p.lastIndexOf("/") + 1);
export const dirName = (p: string) => (p.includes("/") ? p.slice(0, p.lastIndexOf("/")) : p);
