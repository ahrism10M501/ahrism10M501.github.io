import { initClock } from "./clock";
import { initExplorer } from "./explorer";
import { initDesktopIcons } from "./desktop-icons";
import { initWallpaper } from "./wallpaper";
import { initWindowManager } from "./window-manager";
import { openPath } from "./bus";

initClock();
initWallpaper();
initDesktopIcons();
initExplorer();
initWindowManager();

document.querySelectorAll<HTMLElement>('[data-action="show-desktop"]').forEach((b) =>
  b.addEventListener("click", () => window.dispatchEvent(new CustomEvent("shell:show-desktop"))),
);
document.querySelectorAll<HTMLElement>(".dock-apps .dock-item[data-open]").forEach((b) =>
  b.addEventListener("click", () => openPath({ path: b.dataset.open!, url: b.dataset.url, title: b.title })),
);
