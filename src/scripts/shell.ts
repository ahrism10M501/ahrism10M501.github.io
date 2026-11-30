import { initSettings } from "./settings";
import { initClock } from "./clock";
import { initExplorer } from "./explorer";
import { initDesktopIcons } from "./desktop-icons";
import { initWallpaper } from "./wallpaper";
import { initWindowManager } from "./window-manager";
import { initQuickSettings } from "./quick-settings";
import { initClockMenu } from "./clock-menu";
import { initOverview } from "./overview";
import { finishBoot } from "./session";
import { openPath } from "./bus";
import { initConstellation } from "./constellation";
import { initStickyNotes } from "./sticky-notes";

initSettings();
initClock();
initWallpaper();
initDesktopIcons();
initExplorer();
const wm = initWindowManager();
initQuickSettings();
initOverview(wm);
initClockMenu();
initConstellation();
initStickyNotes();
finishBoot();

document.querySelectorAll<HTMLElement>('[data-action="show-desktop"]').forEach((b) =>
  b.addEventListener("click", () => window.dispatchEvent(new CustomEvent("shell:show-desktop"))),
);
document.querySelectorAll<HTMLElement>(".dock-apps .dock-item[data-open]").forEach((b) =>
  b.addEventListener("click", () => openPath({ path: b.dataset.open!, url: b.dataset.url, title: b.title })),
);
document.getElementById("desktop")?.addEventListener("click", (e) => {
  const link = (e.target as Element).closest<HTMLAnchorElement>("a[data-desktop-open]");
  if (!link || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  openPath({ path: link.dataset.desktopOpen!, url: link.getAttribute("href")! });
});
