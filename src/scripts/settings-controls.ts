// 설정 조작 단추들. 빠른 설정 메뉴와 설정 앱이 같은 부품을 쓴다.
import { getSettings, onSettings, setSettings, type Accent, type Settings } from "./settings";
import { h, icon } from "./ui";

type Key = keyof Settings;

export const THEME_OPTIONS = [
  { value: "system", label: "시스템", icon: "sun-moon" },
  { value: "dark", label: "다크", icon: "moon" },
  { value: "light", label: "라이트", icon: "sun" },
  { value: "contrast", label: "고대비", icon: "contrast" },
] as const;

export const ACCENTS: { value: Accent; label: string; color: string }[] = [
  { value: "magenta", label: "마젠타", color: "#dc00c9" },
  { value: "blue", label: "파랑", color: "#4a62ff" },
  { value: "violet", label: "보라", color: "#8b5cf6" },
  { value: "amber", label: "호박", color: "#e08a00" },
  { value: "green", label: "초록", color: "#1f9d62" },
  { value: "red", label: "빨강", color: "#e5484d" },
];

export const WALLPAPERS = [
  { value: "graph", label: "글 그래프" },
  { value: "gradient", label: "그라디언트" },
  { value: "solid", label: "단색" },
] as const;

export const TEXT_SIZES = [
  { value: "s", label: "작게" },
  { value: "m", label: "보통" },
  { value: "l", label: "크게" },
  { value: "xl", label: "아주 크게" },
] as const;

export const MOTIONS = [
  { value: "system", label: "시스템" },
  { value: "full", label: "켜기" },
  { value: "reduced", label: "줄이기" },
] as const;

/** 라디오처럼 하나만 고르는 단추 줄 */
export function segmented<K extends Key>(
  key: K,
  label: string,
  options: readonly { value: string; label: string; icon?: string }[],
): HTMLElement {
  const group = h("div", { class: "seg", role: "radiogroup", "aria-label": label });
  const buttons = options.map((o) => {
    const b = h("button", { type: "button", role: "radio", "data-value": o.value, title: o.label });
    if (o.icon) b.append(icon(o.icon, 14));
    b.append(h("span", {}, o.label));
    b.addEventListener("click", () => setSettings({ [key]: o.value } as Partial<Settings>));
    return b;
  });
  group.append(...buttons);
  group.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    const i = buttons.findIndex((b) => b.getAttribute("aria-checked") === "true");
    const next = buttons[(i + (e.key === "ArrowRight" ? 1 : buttons.length - 1)) % buttons.length];
    next.click();
    next.focus();
    e.preventDefault();
  });
  const sync = (s: Settings) =>
    buttons.forEach((b) => {
      const on = b.dataset.value === String(s[key]);
      b.setAttribute("aria-checked", String(on));
      b.tabIndex = on ? 0 : -1;
    });
  sync(getSettings());
  onSettings(sync);
  return group;
}

export function accentSwatches(): HTMLElement {
  const group = h("div", { class: "swatches", role: "radiogroup", "aria-label": "강조색" });
  const buttons = ACCENTS.map((a) => {
    const b = h("button", { type: "button", role: "radio", class: "swatch", "data-value": a.value, title: a.label, "aria-label": a.label });
    b.style.setProperty("--swatch", a.color);
    b.append(icon("check", 13));
    b.addEventListener("click", () => setSettings({ accent: a.value }));
    return b;
  });
  group.append(...buttons);
  const sync = (s: Settings) => buttons.forEach((b) => b.setAttribute("aria-checked", String(b.dataset.value === s.accent)));
  sync(getSettings());
  onSettings(sync);
  return group;
}

/** 켜고 끄는 알약 단추 (빠른 설정) */
export function pillToggle(opts: {
  label: string;
  iconOn: string;
  iconOff?: string;
  get: () => boolean;
  set: (on: boolean) => void;
  subscribe?: (update: () => void) => void;
}): HTMLButtonElement {
  const b = h("button", { type: "button", class: "pill", "aria-pressed": "false" });
  const ic = h("span", { class: "pill-icon" });
  const text = h("span", { class: "pill-label" }, opts.label);
  b.append(ic, text);
  const sync = () => {
    const on = opts.get();
    b.setAttribute("aria-pressed", String(on));
    ic.replaceChildren(icon(on || !opts.iconOff ? opts.iconOn : opts.iconOff, 16));
  };
  b.addEventListener("click", () => {
    opts.set(!opts.get());
    sync();
  });
  sync();
  onSettings(sync);
  opts.subscribe?.(sync);
  return b;
}

/** 설정 앱용 스위치 줄 */
export function switchRow(opts: { label: string; hint?: string; get: () => boolean; set: (on: boolean) => void }): HTMLElement {
  const input = h("input", { type: "checkbox", role: "switch", class: "switch" });
  const sync = () => (input.checked = opts.get());
  input.addEventListener("change", () => opts.set(input.checked));
  sync();
  onSettings(sync);
  return h("label", { class: "set-row" },
    h("span", { class: "set-text" }, h("span", { class: "set-label" }, opts.label), opts.hint ? h("span", { class: "set-hint" }, opts.hint) : null),
    input,
  );
}

/** 설정 앱용: 제목 + 조작 단추 한 줄 */
export function row(label: string, control: HTMLElement, hint?: string): HTMLElement {
  return h("div", { class: "set-row" },
    h("span", { class: "set-text" }, h("span", { class: "set-label" }, label), hint ? h("span", { class: "set-hint" }, hint) : null),
    control,
  );
}
