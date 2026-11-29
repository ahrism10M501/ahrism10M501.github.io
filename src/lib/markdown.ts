// 빌드 때 쓰는 Markdown·코드 렌더러. 글 본문과 같은 설정(수식, Shiki 테마)을 노트북 셀에도 쓴다.
import { createMarkdownProcessor } from "@astrojs/markdown-remark";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import { codeToHtml } from "shiki";

export const SHIKI_THEME = "github-dark-default";

let processor: ReturnType<typeof createMarkdownProcessor> | undefined;

export async function renderMarkdown(md: string): Promise<string> {
  processor ??= createMarkdownProcessor({
    remarkPlugins: [remarkMath],
    rehypePlugins: [rehypeKatex],
    shikiConfig: { theme: SHIKI_THEME },
  });
  const { code } = await (await processor).render(md);
  return code;
}

/** 원문 보기용: 줄마다 <span class="line"> 이 붙은 Shiki HTML */
export async function highlight(code: string, lang: string): Promise<string> {
  try {
    return await codeToHtml(code, { lang, theme: SHIKI_THEME });
  } catch {
    return await codeToHtml(code, { lang: "text", theme: SHIKI_THEME });
  }
}
