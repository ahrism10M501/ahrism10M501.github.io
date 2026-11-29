// 빌드 때 쓰는 Markdown·코드 렌더러. 글 본문과 같은 설정(수식, Shiki 테마)을 노트북 셀에도 쓴다.
import { createMarkdownProcessor } from "@astrojs/markdown-remark";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import rehypeImages from "./rehype-images.mjs";
import { codeToHtml } from "shiki";

// 다크 색을 기본으로 박고 라이트 색은 --shiki-light 변수로 (src/styles/theme.css)
export const SHIKI_THEMES = { dark: "github-dark-default", light: "github-light-default" } as const;
const SHIKI_OPTS = { themes: SHIKI_THEMES, defaultColor: "dark" } as const;

let processor: ReturnType<typeof createMarkdownProcessor> | undefined;

export async function renderMarkdown(md: string): Promise<string> {
  processor ??= createMarkdownProcessor({
    remarkPlugins: [remarkMath],
    rehypePlugins: [rehypeKatex, rehypeImages],
    shikiConfig: SHIKI_OPTS,
  });
  const { code } = await (await processor).render(md);
  return code;
}

/** 원문 보기용: 줄마다 <span class="line"> 이 붙은 Shiki HTML */
export async function highlight(code: string, lang: string): Promise<string> {
  try {
    return await codeToHtml(code, { lang, ...SHIKI_OPTS });
  } catch {
    return await codeToHtml(code, { lang: "text", ...SHIKI_OPTS });
  }
}
