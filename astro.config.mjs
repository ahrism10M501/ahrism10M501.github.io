// @ts-check
import { defineConfig } from "astro/config";
import { unified } from "@astrojs/markdown-remark";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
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
      rehypePlugins: [rehypeKatex],
    }),
    shikiConfig: { theme: "github-dark-default" },
  },
});
