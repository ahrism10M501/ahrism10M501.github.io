// 빠른 설정 (상단바 오른쪽): 테마·강조색·배경화면·글자 크기, 자주 쓰는 켜기/끄기, 전원 메뉴.
import { openPath } from "./bus";
import { bindPopover } from "./popover";
import { getSettings, setSettings } from "./settings";
import { accentSwatches, pillToggle, segmented, TEXT_SIZES, THEME_OPTIONS, WALLPAPERS } from "./settings-controls";
import { lock, logout, restart } from "./session";
import { visits } from "./stats";
import { SITE } from "../data/site";
import { h, icon } from "./ui";

export function initQuickSettings() {
  const button = document.getElementById("qs-btn");
  const panel = document.getElementById("quick-settings");
  if (!button || !panel) return;

  const explorerOpen = () => !document.body.classList.contains("explorer-closed");
  const toggleExplorer = () => document.querySelector<HTMLElement>('.topbar [data-action="toggle-explorer"]')?.click();
  const explorerPill = pillToggle({
    label: "탐색기", iconOn: "panel-right",
    get: explorerOpen, set: () => toggleExplorer(),
    subscribe: (update) => new MutationObserver(update).observe(document.body, { attributes: true, attributeFilter: ["class"] }),
  });
  const motionPill = pillToggle({
    label: "움직임 줄이기", iconOn: "accessibility",
    get: () => getSettings().motion === "reduced", set: (on) => setSettings({ motion: on ? "reduced" : "system" }),
  });
  const dndPill = pillToggle({
    label: "방해 금지", iconOn: "bell-off", iconOff: "bell",
    get: () => getSettings().dnd, set: (on) => setSettings({ dnd: on }),
  });
  const lightPill = pillToggle({
    label: "라이트 모드", iconOn: "sun", iconOff: "moon",
    get: () => document.documentElement.dataset.theme === "light",
    set: (on) => setSettings({ theme: on ? "light" : "dark" }),
  });

  // 로그아웃은 실수로 누르기 쉬워서 두 번 눌러야 한다
  const logoutBtn = h("button", { type: "button", class: "qs-power", title: "로그아웃 (배치·설정 초기화)", "aria-label": "로그아웃" }, icon("log-out", 16));
  let armed = 0;
  logoutBtn.addEventListener("click", () => {
    if (armed) return logout();
    logoutBtn.classList.add("is-armed");
    logoutBtn.title = "한 번 더 누르면 배치와 설정을 모두 지웁니다";
    armed = window.setTimeout(() => {
      armed = 0;
      logoutBtn.classList.remove("is-armed");
      logoutBtn.title = "로그아웃 (배치·설정 초기화)";
    }, 3000);
  });
  const powerBtn = (iconName: string, label: string, fn: () => void) => {
    const b = h("button", { type: "button", class: "qs-power", title: label, "aria-label": label }, icon(iconName, 16));
    b.addEventListener("click", fn);
    return b;
  };

  const visitorLine = h("span", { class: "qs-visits" });

  panel.append(
    h("div", { class: "qs-pills" }, lightPill, explorerPill, motionPill, dndPill),
    h("div", { class: "qs-section" }, h("div", { class: "qs-title" }, "테마"), segmented("theme", "테마", THEME_OPTIONS)),
    h("div", { class: "qs-section" }, h("div", { class: "qs-title" }, "강조색"), accentSwatches()),
    h("div", { class: "qs-section" }, h("div", { class: "qs-title" }, "배경화면"), segmented("wallpaper", "배경화면", WALLPAPERS)),
    h("div", { class: "qs-section" }, h("div", { class: "qs-title" }, "본문 글자 크기"), segmented("text", "본문 글자 크기", TEXT_SIZES)),
    h("div", { class: "qs-footer" },
      h("div", { class: "qs-user" },
        h("span", { class: "qs-avatar", "aria-hidden": "true" }, SITE.owner.slice(0, 1).toUpperCase()),
        h("span", { class: "qs-user-text" }, h("span", { class: "qs-user-name" }, SITE.owner), visitorLine),
      ),
      powerBtn("settings", "설정 열기", () => {
        popover.hide();
        openPath({ path: "app:settings", title: "설정" });
      }),
      powerBtn("lock", "잠금", () => lock()),
      powerBtn("rotate-ccw", "다시 시작", () => restart()),
      logoutBtn,
    ),
  );

  const popover = bindPopover(button, panel, () => {
    visits("TOTAL").then((n) => (visitorLine.textContent = n === null ? "" : `방문자 ${n.toLocaleString("ko-KR")}명`));
  });
}
