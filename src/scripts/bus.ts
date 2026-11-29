// 셸 안에서 쓰는 이벤트. 창 관리자가 생기면 "shell:open"을 받아 창을 연다.
export interface OpenRequest {
  path: string; // "~/posts/2026/2026-03-24-nn1.md", "~/posts", "app:terminal"
  url?: string;
  kind?: string;
  title?: string;
}

export function openPath(req: OpenRequest) {
  window.dispatchEvent(new CustomEvent<OpenRequest>("shell:open", { detail: req }));
}

/** 배경 그래프에서 강조할 콘텐츠 id (null이면 해제) */
export function hoverNode(id: string | null) {
  window.dispatchEvent(new CustomEvent<string | null>("shell:hover-node", { detail: id }));
}

export function toast(title: string, detail?: string, ms = 2600, onClick?: () => void) {
  const region = document.getElementById("toasts");
  if (!region) return;
  const el = document.createElement(onClick ? "button" : "div");
  el.className = "toast";
  el.textContent = title;
  if (detail) {
    const small = document.createElement("small");
    small.textContent = detail;
    el.append(small);
  }
  if (onClick) {
    (el as HTMLButtonElement).type = "button";
    el.addEventListener("click", () => {
      el.remove();
      onClick();
    });
  }
  region.append(el);
  setTimeout(() => el.remove(), ms);
}

export const store = {
  get<T>(key: string, fallback: T): T {
    try {
      const raw = localStorage.getItem(`ahrism:${key}`);
      return raw === null ? fallback : (JSON.parse(raw) as T);
    } catch {
      return fallback;
    }
  },
  set(key: string, value: unknown) {
    try {
      localStorage.setItem(`ahrism:${key}`, JSON.stringify(value));
    } catch {
      /* 사생활 보호 모드 등: 저장 못 해도 동작은 한다 */
    }
  },
};

export const isNarrow = () => window.matchMedia("(max-width: 767px)").matches;
export { reducedMotion } from "./settings";
