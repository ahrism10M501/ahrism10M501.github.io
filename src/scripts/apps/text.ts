// Text 앱: 코드·텍스트 첨부를 줄 번호와 함께 (읽기 전용). 하이라이트는 열 때만 불러온다.
import { h, humanSize, icon } from "../ui";
import type { AppContext } from "./image";

const LANG: Record<string, string> = {
  py: "python", js: "javascript", ts: "typescript", sh: "bash", c: "c", h: "c", cpp: "cpp",
  java: "java", json: "json", yml: "yaml", yaml: "yaml", toml: "ini", html: "xml", css: "css", md: "markdown",
};
const LABEL: Record<string, string> = { python: "Python", javascript: "JavaScript", typescript: "TypeScript", bash: "Shell", markdown: "Markdown" };

async function highlighter(lang: string) {
  const hljs = (await import("highlight.js/lib/core")).default;
  const loaders: Record<string, () => Promise<any>> = {
    python: () => import("highlight.js/lib/languages/python"),
    javascript: () => import("highlight.js/lib/languages/javascript"),
    typescript: () => import("highlight.js/lib/languages/typescript"),
    bash: () => import("highlight.js/lib/languages/bash"),
    c: () => import("highlight.js/lib/languages/c"),
    cpp: () => import("highlight.js/lib/languages/cpp"),
    java: () => import("highlight.js/lib/languages/java"),
    json: () => import("highlight.js/lib/languages/json"),
    yaml: () => import("highlight.js/lib/languages/yaml"),
    ini: () => import("highlight.js/lib/languages/ini"),
    xml: () => import("highlight.js/lib/languages/xml"),
    css: () => import("highlight.js/lib/languages/css"),
    markdown: () => import("highlight.js/lib/languages/markdown"),
  };
  if (loaders[lang] && !hljs.getLanguage(lang)) hljs.registerLanguage(lang, (await loaders[lang]()).default);
  return hljs;
}

export async function mountTextViewer(ctx: AppContext, file: { path: string; url: string; size?: number }) {
  const name = file.path.slice(file.path.lastIndexOf("/") + 1);
  const ext = name.includes(".") ? name.slice(name.lastIndexOf(".") + 1).toLowerCase() : "";
  const lang = LANG[ext];
  const gutter = h("pre", { class: "tv-gutter", "aria-hidden": "true" });
  const code = h("code", { class: "hljs" }, "불러오는 중…");
  const pane = h("div", { class: "tv-pane", tabindex: "0", "aria-label": name }, gutter, h("pre", { class: "tv-code" }, code));
  const lines = h("span", {}, "");
  const tab = h("div", { class: "editor-tab", title: file.path }, icon("file-code", 13), h("span", {}, name));
  const dl = h("a", { class: "tool-btn", href: file.url, download: name, title: "내려받기", "aria-label": "내려받기" }, icon("download", 15));
  ctx.body.replaceChildren(
    h("div", { class: "tv" },
      h("div", { class: "editor-bar" }, tab, h("span", { class: "tool-spacer" }), dl),
      pane,
      h("footer", { class: "editor-status" }, h("span", {}, LABEL[lang ?? ""] ?? (lang ?? "Plain Text")), h("span", {}, "UTF-8"), lines, h("span", {}, humanSize(file.size)), h("span", {}, "읽기 전용")),
    ),
  );
  try {
    const text = await (await fetch(file.url)).text();
    const n = text.replace(/\n$/, "").split("\n").length;
    gutter.textContent = Array.from({ length: n }, (_, i) => i + 1).join("\n");
    lines.textContent = `${n}줄`;
    if (lang) {
      const hljs = await highlighter(lang);
      code.innerHTML = hljs.highlight(text.replace(/\n$/, ""), { language: lang, ignoreIllegals: true }).value;
    } else code.textContent = text;
  } catch {
    code.textContent = "파일을 불러오지 못했습니다";
  }
}
