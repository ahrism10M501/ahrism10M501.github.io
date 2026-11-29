// 전원 메뉴: 잠금 화면, 다시 시작(부팅 화면), 로그아웃(배치·설정 초기화).
import { SITE } from "../data/site";
import { reducedMotion } from "./settings";
import { closeAllPopovers } from "./popover";
import { h } from "./ui";

const BOOT_FLAG = "ahrism:boot";

const timeFmt = new Intl.DateTimeFormat("ko-KR", { hour: "2-digit", minute: "2-digit", hour12: false });
const dateFmt = new Intl.DateTimeFormat("ko-KR", { month: "long", day: "numeric", weekday: "long" });

export function lock() {
  if (document.querySelector(".lock")) return;
  closeAllPopovers();
  const time = h("div", { class: "lock-time" });
  const date = h("div", { class: "lock-date" });
  const tick = () => {
    const now = new Date();
    time.textContent = timeFmt.format(now);
    date.textContent = dateFmt.format(now);
  };
  tick();
  const timer = window.setInterval(tick, 10_000);
  const screen = h("div", { class: "lock", role: "dialog", "aria-modal": "true", "aria-label": "잠금 화면", tabindex: "-1" },
    h("div", { class: "lock-clock" }, time, date),
    h("div", { class: "lock-user" },
      h("div", { class: "lock-avatar", "aria-hidden": "true" }, SITE.owner.slice(0, 1).toUpperCase()),
      h("div", { class: "lock-name" }, SITE.owner),
      h("div", { class: "lock-hint" }, "아무 키나 누르거나 클릭하면 잠금이 풀려요"),
    ),
  );
  document.body.append(screen);
  const previous = document.activeElement as HTMLElement | null;
  screen.focus();

  const unlock = () => {
    window.clearInterval(timer);
    screen.removeEventListener("pointerup", unlock);
    screen.removeEventListener("keydown", onKey);
    const done = () => {
      screen.remove();
      previous?.focus?.({ preventScroll: true });
    };
    if (reducedMotion()) return done();
    screen.animate([{ transform: "none", opacity: 1 }, { transform: "translateY(-100%)", opacity: 0.6 }], {
      duration: 320, easing: "cubic-bezier(.4,0,.2,1)",
    }).finished.then(done);
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Tab") return e.preventDefault(); // 잠긴 동안 뒤쪽으로 포커스가 새지 않게
    unlock();
  };
  // 잠그려고 누른 그 클릭이 바로 풀지 않도록 한 박자 쉬고 받는다
  setTimeout(() => {
    screen.addEventListener("pointerup", unlock);
    screen.addEventListener("keydown", onKey);
  }, 250);
}

/** 다시 시작: 창을 모두 닫고 부팅 화면부터 */
export function restart() {
  closeAllPopovers();
  sessionStorage.setItem(BOOT_FLAG, "1");
  document.documentElement.classList.add("shutting-down");
  setTimeout(() => location.assign("/"), reducedMotion() ? 0 : 450);
}

/** 로그아웃: 이 브라우저에 저장된 배치·설정·기록을 지우고 처음 상태로 */
export function logout() {
  closeAllPopovers();
  const keep = new Set(["skipgc"]); // 통계 제외 표시는 남긴다
  for (const k of Object.keys(localStorage)) if (k.startsWith("ahrism:") && !keep.has(k)) localStorage.removeItem(k);
  sessionStorage.clear();
  sessionStorage.setItem(BOOT_FLAG, "1");
  location.assign("/");
}

/** 부팅 화면은 <head> 인라인 스크립트가 html.booting 을 붙여 바로 그린다. 여기서는 걷어낸다. */
export function finishBoot() {
  const root = document.documentElement;
  if (!root.classList.contains("booting")) return;
  sessionStorage.removeItem(BOOT_FLAG);
  setTimeout(() => {
    root.classList.add("boot-done");
    setTimeout(() => root.classList.remove("booting", "boot-done"), 400);
  }, reducedMotion() ? 0 : 1100);
}

