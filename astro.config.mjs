// @ts-check
import { defineConfig } from "astro/config";
import { unified } from "@astrojs/markdown-remark";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import rehypeImages from "./src/lib/rehype-images.mjs";
import { legacyRedirects } from "./src/data/legacy.mjs";

export default defineConfig({
  site: "https://ahrism10m501.github.io",
  trailingSlash: "always",
  // 예전 사이트 주소 (src/data/legacy.mjs)
  redirects: legacyRedirects,
  markdown: {
    // 수식($...$) 때문에 기본 Sätteri 대신 remark/rehype 파이프라인을 쓴다
    processor: unified({
      remarkPlugins: [remarkMath],
      rehypePlugins: [rehypeKatex, rehypeImages],
    }),
    // 다크 색이 기본, 라이트 테마는 --shiki-light 변수로 (src/styles/theme.css)
    shikiConfig: { themes: { dark: "github-dark-default", light: "github-light-default" }, defaultColor: "dark" },
  },
});
