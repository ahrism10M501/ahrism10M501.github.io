// 사용자 설정: localStorage 한 곳(ahrism:settings)에 두고 <html data-*> 로 적용한다.
// 첫 화면 깜빡임을 막는 같은 로직이 Desktop.astro <head> 에 인라인으로도 있다 (APPLY_INLINE).

export type Theme = "system" | "dark" | "light" | "contrast";
export type Accent = "magenta" | "blue" | "violet" | "amber" | "green" | "red";
export type Wallpaper = "graph" | "gradient" | "solid";
export type TextSize = "s" | "m" | "l" | "xl";
export type Motion = "system" | "full" | "reduced";

export interface Settings {
  theme: Theme;
  accent: Accent;
  wallpaper: Wallpaper;
  text: TextSize;
  motion: Motion;
  dnd: boolean; // 방해 금지: 새 글 배너를 띄우지 않는다
}

export const DEFAULTS: Settings = {
  theme: "dark",
  accent: "magenta",
  wallpaper: "graph",
  text: "m",
  motion: "system",
  dnd: false,
};

const KEY = "ahrism:settings";
const listeners = new Set<(s: Settings) => void>();
let current: Settings = load();

function load(): Settings {
  try {
    return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) || "{}") };
  } catch {
    return { ...DEFAULTS };
  }
}

export const getSettings = () => current;

export function setSettings(patch: Partial<Settings>) {
  current = { ...current, ...patch };
  try {
    localStorage.setItem(KEY, JSON.stringify(current));
  } catch {
    /* 저장 못 해도 이번 방문에는 적용 */
  }
  apply();
  listeners.forEach((fn) => fn(current));
}

export function onSettings(fn: (s: Settings) => void) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

const darkQuery = () => window.matchMedia("(prefers-color-scheme: dark)");
const motionQuery = () => window.matchMedia("(prefers-reduced-motion: reduce)");

export const resolvedTheme = (s = current): Exclude<Theme, "system"> =>
  s.theme === "system" ? (darkQuery().matches ? "dark" : "light") : s.theme;

/** 설정이나 시스템이 움직임 줄이기를 원하는지 */
export const reducedMotion = (s = current) =>
  s.motion === "reduced" || (s.motion === "system" && motionQuery().matches);

export function apply() {
  const root = document.documentElement;
  root.dataset.theme = resolvedTheme();
  root.dataset.accent = current.accent;
  root.dataset.wallpaper = current.wallpaper;
  root.dataset.text = current.text;
  root.dataset.motion = reducedMotion() ? "reduced" : "full";
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", resolvedTheme() === "light" ? "#e9ecf1" : "#0a0a0a");
}

export function initSettings() {
  apply();
  darkQuery().addEventListener("change", () => current.theme === "system" && setSettings({}));
  motionQuery().addEventListener("change", () => current.motion === "system" && setSettings({}));
  // 다른 탭에서 바꾸면 따라간다
  window.addEventListener("storage", (e) => {
    if (e.key !== KEY) return;
    current = load();
    apply();
    listeners.forEach((fn) => fn(current));
  });
}

