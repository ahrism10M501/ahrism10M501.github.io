// 빌드 뒤에 dist/cv/print/ 를 A4 PDF로 찍어 dist/cv/cv.pdf 로 둔다.
// 사용: node scripts/cv-pdf.mjs [dist 폴더]
import { chromium } from "@playwright/test";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const dist = resolve(process.argv[2] ?? "dist");
const src = resolve(dist, "cv/print/index.html");
const out = resolve(dist, "cv/cv.pdf");
if (!existsSync(src)) {
  console.error(`cv-pdf: ${src} 가 없습니다. 먼저 astro build 를 실행하세요.`);
  process.exit(1);
}

const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  await page.goto(pathToFileURL(src).href, { waitUntil: "networkidle", timeout: 30_000 }).catch(() => {
    // 글꼴 CDN 이 느려도 PDF 는 만든다 (시스템 글꼴로)
  });
  await page.evaluate(() => document.fonts.ready);
  await page.pdf({ path: out, format: "A4", printBackground: true, preferCSSPageSize: true });
  console.log(`cv-pdf: ${out}`);
} finally {
  await browser.close();
}
