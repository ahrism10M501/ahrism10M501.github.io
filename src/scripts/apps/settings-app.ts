// 설정 앱: 빠른 설정의 모든 항목 + 알림·통계·키보드 단축키·정보.
import { getSettings, setSettings, DEFAULTS } from "../settings";
import { accentSwatches, MOTIONS, row, segmented, switchRow, TEXT_SIZES, THEME_OPTIONS, WALLPAPERS } from "../settings-controls";
import { isSkippingMe, setSkipMe, visits } from "../stats";
import { store, toast } from "../bus";
import { SITE } from "../../data/site";
import { h, icon } from "../ui";

const SECTIONS = [
  { id: "look", label: "모양", icon: "palette" },
  { id: "access", label: "접근성", icon: "accessibility" },
  { id: "notify", label: "알림", icon: "bell" },
  { id: "privacy", label: "통계·개인정보", icon: "chart-column" },
  { id: "keys", label: "키보드", icon: "keyboard" },
  { id: "about", label: "정보", icon: "info" },
] as const;
type SectionId = (typeof SECTIONS)[number]["id"];

const SHORTCUTS: [string, string][] = [
  ["Ctrl + K", "개요 · 검색"],
  ["Ctrl + Shift + E", "파일 탐색기 열고 닫기"],
  ["Alt + ↑ / Alt + ↓", "창 최대화 / 최소화"],
  ["더블클릭 (제목줄)", "최대화 ↔ 원래 크기"],
  ["화면 끝으로 끌기", "위: 최대화 · 왼쪽/오른쪽: 반쪽"],
  ["← →", "이미지 넘기기 (이미지 창)"],
  ["Tab · ↑ ↓ · Ctrl + L", "터미널: 자동 완성 · 기록 · 지우기"],
  ["Esc", "메뉴·개요 닫기"],
];

export function mountSettings(body: HTMLElement, start: SectionId = "look") {
  const nav = h("nav", { class: "set-nav", "aria-label": "설정 항목" });
  const main = h("div", { class: "set-main", tabindex: "-1" });
  const buttons = SECTIONS.map((s) => {
    const b = h("button", { type: "button", class: "set-nav-item", "data-section": s.id }, icon(s.icon, 16), h("span", {}, s.label));
    b.addEventListener("click", () => show(s.id));
    return b;
  });
  nav.append(...buttons);
  body.replaceChildren(h("div", { class: "settings" }, nav, main));

  function page(title: string, ...children: (Node | null)[]) {
    main.replaceChildren(h("h2", { class: "set-h" }, title), ...children.filter(Boolean) as Node[]);
    main.scrollTop = 0;
  }
  const group = (title: string | null, ...rows: HTMLElement[]) =>
    h("section", { class: "set-group" }, title ? h("h3", {}, title) : null, h("div", { class: "set-card" }, ...rows));

  function show(id: SectionId) {
    buttons.forEach((b) => b.setAttribute("aria-current", String(b.dataset.section === id)));
    if (id === "look") {
      page("모양",
        group(null,
          row("테마", segmented("theme", "테마", THEME_OPTIONS), "시스템은 기기 설정(다크/라이트)을 따라갑니다"),
          row("강조색", accentSwatches()),
        ),
        group("배경화면",
          row("종류", segmented("wallpaper", "배경화면", WALLPAPERS), "글 그래프: 글 사이 연결이 천천히 돌아요"),
        ),
        group("글자",
          row("본문 글자 크기", segmented("text", "본문 글자 크기", TEXT_SIZES), "글·README 본문에만 적용돼요"),
        ),
      );
    } else if (id === "access") {
      page("접근성",
        group(null,
          row("움직임", segmented("motion", "움직임", MOTIONS), "줄이면 창 애니메이션과 배경 회전이 멈춰요"),
          row("고대비", segmented("theme", "테마", THEME_OPTIONS.filter((o) => o.value === "contrast" || o.value === "dark")), "검은 바탕 + 흰 글씨 + 굵은 포커스 테두리"),
          row("본문 글자 크기", segmented("text", "본문 글자 크기", TEXT_SIZES)),
        ),
      );
    } else if (id === "notify") {
      const resetBtn = h("button", { type: "button", class: "btn" }, "읽은 기록 지우기");
      resetBtn.addEventListener("click", () => {
        store.set("seen", null);
        store.set("notes", []);
        toast("읽은 기록을 지웠어요", "다음 방문은 첫 방문처럼 시작합니다");
      });
      page("알림",
        group(null,
          switchRow({ label: "방해 금지", hint: "켜면 새 글 배너가 뜨지 않아요 (알림 목록에는 남아요)", get: () => getSettings().dnd, set: (on) => setSettings({ dnd: on }) }),
        ),
        group("지난 방문",
          row("기록", resetBtn, "새 글 알림은 이 브라우저가 지난번에 본 글 목록과 비교해서 만들어요. 서버에는 아무것도 저장하지 않아요."),
        ),
      );
    } else if (id === "privacy") {
      const total = h("strong", {}, "…");
      const week = h("strong", {}, "…");
      const statsCard = group("방문자 (GoatCounter)",
        row("전체", total),
        row("최근 7일", week),
      );
      Promise.all([visits("TOTAL"), visits("TOTAL", "week")]).then(([a, w]) => {
        if (a === null) {
          statsCard.replaceChildren(h("h3", {}, "방문자 (GoatCounter)"), h("p", { class: "set-note" }, "방문 수를 아직 읽을 수 없어요. GoatCounter 설정에서 “Allow adding visitor counts on your website”를 켜면 여기에 보여요."));
          return;
        }
        total.textContent = `${a.toLocaleString("ko-KR")}명`;
        week.textContent = w === null ? "-" : `${w.toLocaleString("ko-KR")}명`;
      });
      page("통계·개인정보",
        h("p", { class: "set-note" },
          "이 사이트는 쿠키 없는 GoatCounter로 방문 수만 셉니다. IP·개인 정보는 저장하지 않아요. 광고 차단기가 있으면 세지지 않을 수 있어요."),
        statsCard,
        group("내 방문",
          switchRow({ label: "이 브라우저의 방문은 세지 않기", hint: "사이트 주인용. 이 기기·브라우저에서만 적용돼요", get: isSkippingMe, set: setSkipMe }),
        ),
      );
    } else if (id === "keys") {
      page("키보드 단축키",
        h("div", { class: "set-card" }, ...SHORTCUTS.map(([k, d]) => h("div", { class: "set-row" }, h("span", { class: "set-label" }, d), h("kbd", {}, k)))),
      );
    } else {
      const resetBtn = h("button", { type: "button", class: "btn" }, "설정 초기화");
      resetBtn.addEventListener("click", () => {
        setSettings({ ...DEFAULTS });
        toast("설정을 처음 값으로 돌렸어요");
      });
      page("정보",
        h("div", { class: "about-card" },
          h("div", { class: "about-logo", "aria-hidden": "true" }, SITE.owner.slice(0, 1).toUpperCase()),
          h("div", {},
            h("div", { class: "about-name" }, "ahrism desktop"),
            h("div", { class: "set-hint" }, "Astro 7 · GitHub Pages · 서버 없는 정적 사이트"),
          ),
        ),
        group(null,
          row("소스 코드", h("a", { class: "btn", href: SITE.repo, target: "_blank", rel: "noopener" }, "GitHub에서 보기")),
          row("글쓰기", h("span", { class: "set-hint" }, "eon-editor 로 src/content 에 Markdown 을 씁니다")),
          row("아이콘", h("a", { class: "set-hint", href: "https://lucide.dev", target: "_blank", rel: "noopener" }, "Lucide (ISC)")),
          row("처음 값으로", resetBtn),
        ),
      );
    }
  }
  show(start);
}
