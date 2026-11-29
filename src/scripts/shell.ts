import { initClock } from "./clock";
import { initExplorer } from "./explorer";
import { initDesktopIcons } from "./desktop-icons";
import { initWallpaper } from "./wallpaper";
import { toast, type OpenRequest } from "./bus";

initClock();
initWallpaper();
initDesktopIcons();
initExplorer();

// 창 관리자가 아직 없어서, 열기 요청은 알림으로만 보여 준다.
window.addEventListener("shell:open", (e) => {
  const { path, title } = (e as CustomEvent<OpenRequest>).detail;
  toast(title ?? path.split("/").pop() ?? path, `${path} — 창은 다음 단계에서 열립니다`);
});

document.querySelectorAll<HTMLElement>('[data-action="show-desktop"]').forEach((b) =>
  b.addEventListener("click", () => window.dispatchEvent(new CustomEvent("shell:show-desktop"))),
);
document.querySelectorAll<HTMLElement>(".dock-item[data-open]").forEach((b) =>
  b.addEventListener("click", () => {
    window.dispatchEvent(new CustomEvent("shell:open", { detail: { path: b.dataset.open!, title: b.title } }));
  }),
);
