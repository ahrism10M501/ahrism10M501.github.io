const fs = require('node:fs');
const path = require('node:path');
const { test, expect } = require('@playwright/test');
const { parse } = require('yaml');

const labels = parse(fs.readFileSync(path.join(__dirname, '../../src/data/labels.yml'), 'utf8'));

test.use({ viewport: { width: 1440, height: 900 } });

test('posts shows category folders (labels.yml order) before year folders', async ({ page }) => {
  await page.goto('./posts/');
  const names = await page.locator('.window .files-item .files-name').allTextContents();
  // 글이 없는 분야는 폴더가 없다. 분야·연도가 늘어도 순서 규칙만 검사한다.
  const cats = Object.values(labels.post_categories).filter((label) => names.includes(label));
  const years = names.filter((name) => /^\d{4}$/.test(name)).sort().reverse();
  expect(cats.length).toBeGreaterThan(0);
  expect(years.length).toBeGreaterThan(0);
  expect(names).toEqual([...cats, ...years]);
});

test('a series folder lists posts in order and the post links to prev/next', async ({ page }) => {
  await page.goto('./posts/ai/밑바닥부터-신경망/');
  const subs = await page.locator('.window .files-sub').allTextContents();
  expect(subs.map((s) => s.trim().slice(0, 2))).toEqual(['1.', '2.', '3.', '4.', '5.']);

  // 바로가기로 열어도 실제 글 주소로, 같은 창 하나
  await page.locator('.window .files-item').nth(2).locator('a').dblclick();
  await expect(page).toHaveURL(/\/posts\/2025\/nn-from-scratch-3\/$/);
  const doc = page.locator('.window.app-editor');
  await expect(doc.locator('.doc-trail')).toContainText('AI·머신러닝');
  await expect(doc.locator('.doc-trail')).toContainText('밑바닥부터 신경망');
  await expect(doc.locator('.doc-trail-count')).toHaveText('3 / 5');
  await doc.locator('.doc-series-link.is-next').click();
  await expect(page).toHaveURL(/\/posts\/2025\/nn-from-scratch-4\/$/);
});

test('tags: grouped topics, search and tag links', async ({ page }) => {
  await page.goto('./tags/');
  const names = await page.locator('.window .files-name').allTextContents();
  expect(names).toContain('Python');
  expect(names).not.toContain('python'); // src/data/tags.yml 로 합쳐짐
  expect(names).not.toContain('파이썬');
  expect(names).toContain('네트워크');
  expect(names).not.toContain('소켓');
  expect(names).not.toContain('밑바닥부터-신경망');

  await page.goto('./posts/2026/nn1/');
  await page.locator('.window .doc-tag', { hasText: '#딥러닝' }).click();
  await expect(page.locator('.window.app-files .window-title')).toHaveText('딥러닝');

  const toggle = page.locator('.topbar [data-action="toggle-explorer"]');
  await toggle.click();
  await page.locator('.explorer-search input').fill('#네트워크');
  await expect(page.locator('#explorer .tree-item.is-match')).toHaveCount(3);
  await toggle.click();

  await page.keyboard.press('Control+k');
  await page.locator('.ov-input').fill('#디자인');
  await expect(page.locator('.ov-group').first()).toHaveText('태그');
  await expect(page.locator('.ov-item').first()).toContainText('#디자인 패턴');
});

test('posts without a date line get the date from the file name', async ({ page }) => {
  await page.goto('./posts/2025/nn-from-scratch-1/');
  await expect(page.locator('.window .doc-meta')).toContainText('2025년 11월 3일');
});
