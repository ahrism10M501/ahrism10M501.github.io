const dateFormat = new Intl.DateTimeFormat("ko-KR", {
  month: "long", day: "numeric", weekday: "short",
});
const timeFormat = new Intl.DateTimeFormat("ko-KR", {
  hour: "2-digit", minute: "2-digit", hourCycle: "h23",
});

export function initClock() {
  const el = document.getElementById("clock") as HTMLTimeElement | null;
  if (!el) return;
  const date = el.querySelector(".clock-date")!;
  const time = el.querySelector(".clock-time")!;
  const tick = () => {
    const now = new Date();
    date.textContent = dateFormat.format(now);
    time.textContent = timeFormat.format(now);
    el.dateTime = now.toISOString();
    setTimeout(tick, 60_000 - (now.getSeconds() * 1000 + now.getMilliseconds()) + 50);
  };
  tick();
}
