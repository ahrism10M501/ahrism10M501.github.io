import { isNarrow, store } from "./bus";

export function initStickyNotes() {
  const element = document.querySelector<HTMLElement>(".sticky-notes");
  if (!element) return;
  const widget = element;
  const desktop = widget.parentElement!;
  const toggle = widget.querySelector<HTMLButtonElement>(".sticky-toggle")!;
  const grip = widget.querySelector<HTMLButtonElement>(".sticky-grip")!;
  const list = widget.querySelector<HTMLElement>(".sticky-note-list")!;
  let position = store.get<{ x: number; y: number } | null>("sticky:position", null);
  let expanded = store.get<boolean | null>("sticky:expanded", null);

  function place() {
    const point = isNarrow() ? null : position;
    widget.style.left = point ? `${Math.max(0, Math.min(point.x, desktop.clientWidth - widget.offsetWidth))}px` : "";
    widget.style.top = point ? `${Math.max(0, Math.min(point.y, desktop.clientHeight - widget.offsetHeight))}px` : "";
  }

  function render() {
    const open = expanded ?? !isNarrow();
    list.hidden = !open;
    toggle.setAttribute("aria-expanded", String(open));
    place();
  }
  toggle.addEventListener("click", () => {
    expanded = Boolean(list.hidden);
    store.set("sticky:expanded", expanded);
    render();
  });

  let drag: { id: number; x: number; y: number } | undefined;
  grip.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 || isNarrow()) return;
    drag = { id: event.pointerId, x: event.clientX - widget.offsetLeft, y: event.clientY - widget.offsetTop };
    grip.setPointerCapture(event.pointerId);
  });
  grip.addEventListener("pointermove", (event) => {
    if (!drag || drag.id !== event.pointerId) return;
    position = { x: event.clientX - drag.x, y: event.clientY - drag.y };
    place();
  });
  grip.addEventListener("lostpointercapture", () => {
    drag = undefined;
    if (position) {
      position = { x: widget.offsetLeft, y: widget.offsetTop };
      store.set("sticky:position", position);
    }
  });
  grip.addEventListener("keydown", (event) => {
    const offsets: Record<string, [number, number]> = {
      ArrowLeft: [-16, 0], ArrowRight: [16, 0], ArrowUp: [0, -16], ArrowDown: [0, 16],
    };
    const offset = offsets[event.key];
    if (!offset && event.key !== "Home") return;
    event.preventDefault();
    position = offset ? { x: widget.offsetLeft + offset[0], y: widget.offsetTop + offset[1] } : null;
    place();
    if (position) position = { x: widget.offsetLeft, y: widget.offsetTop };
    store.set("sticky:position", position);
  });

  window.addEventListener("resize", render);
  render();
}
