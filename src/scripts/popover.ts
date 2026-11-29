// 상단바 메뉴(빠른 설정·알림/달력)를 여닫는다. 한 번에 하나만 열리고, 바깥을 누르거나 Esc 로 닫힌다.
const open = new Set<() => void>();

export interface Popover {
  show(): void;
  hide(): void;
  toggle(): void;
  readonly isOpen: boolean;
}

export function bindPopover(button: HTMLElement, panel: HTMLElement, onOpen?: () => void): Popover {
  let isOpen = false;
  const hide = () => {
    if (!isOpen) return;
    isOpen = false;
    panel.hidden = true;
    button.setAttribute("aria-expanded", "false");
    open.delete(hide);
  };
  const show = () => {
    open.forEach((close) => close());
    isOpen = true;
    onOpen?.();
    panel.hidden = false;
    button.setAttribute("aria-expanded", "true");
    open.add(hide);
    // 첫 번째로 누를 수 있는 것에 포커스
    panel.querySelector<HTMLElement>("[data-autofocus], button, [href], input")?.focus({ preventScroll: true });
  };
  const toggle = () => (isOpen ? hide() : show());
  button.addEventListener("click", toggle);
  document.addEventListener("pointerdown", (e) => {
    if (isOpen && !panel.contains(e.target as Node) && !button.contains(e.target as Node)) hide();
  });
  panel.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      hide();
      button.focus();
    }
  });
  return { show, hide, toggle, get isOpen() { return isOpen; } };
}

export const closeAllPopovers = () => open.forEach((close) => close());
