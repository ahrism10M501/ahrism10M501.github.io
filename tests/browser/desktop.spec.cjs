const { test, expect } = require('@playwright/test');

const settled = (page) => page.waitForFunction(() => document.getAnimations().length === 0);

function collectErrors(page) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('response', (r) => r.status() >= 400 && r.url().startsWith('http://127.0.0.1') && errors.push(`${r.status()} ${r.url()}`));
  return errors;
}

test.describe('desktop shell', () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test('home shortcuts open the three newest published posts', async ({ page, request }) => {
    const files = await (await request.get('./fs.json')).json();
    const latest = files.filter((file) => !file.lk && file.u.startsWith('/posts/') && ['md', 'ipynb'].includes(file.k))
      .sort((a, b) => (b.d ?? '').localeCompare(a.d ?? '') || a.p.localeCompare(b.p))
      .slice(0, 3);
    await page.goto('./');
    const shortcuts = page.locator('.desk-recent a');
    await expect(shortcuts).toHaveCount(3);
    await expect(shortcuts).toHaveText(latest.map((file) => file.ti));
    for (let i = 0; i < latest.length; i++) {
      await expect(shortcuts.nth(i)).toHaveAttribute('href', latest[i].u);
    }
    await shortcuts.first().dblclick();
    await expect(page).toHaveURL(new URL(latest[0].u, page.url()).href);
    await expect(page.locator('.window.is-focused')).toBeVisible();
    await page.reload();
    await expect(shortcuts).toHaveCount(0);
  });

  test('Twinkle notes can be moved, folded and reopened from the desktop', async ({ page }) => {
    await page.goto('./');
    const widget = page.getByRole('region', { name: '스티키 노트' });
    const toggle = widget.getByRole('button', { name: '스티키 노트', exact: true });
    const grip = widget.getByRole('button', { name: /위치 이동/ });
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    const before = await widget.boundingBox();
    const handle = await grip.boundingBox();
    await page.mouse.move(handle.x + handle.width / 2, handle.y + handle.height / 2);
    await page.mouse.down();
    await page.mouse.move(handle.x - 84, handle.y + 86, { steps: 5 });
    await page.mouse.up();
    const after = await widget.boundingBox();
    expect(after.x).toBeLessThan(before.x - 50);
    await toggle.click();
    await page.reload();
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect((await widget.boundingBox()).x).toBeCloseTo(after.x);
    await toggle.click();
    const note = widget.locator('a.sticky-note').first();
    await expect(note).toHaveAttribute('href', /^\/twinkle\/.+\/$/);
    const url = new URL(await note.getAttribute('href'), page.url());
    await note.click();
    await expect(page).toHaveURL(url.href);
  });

  test('folder → Files window → document window, with URL and dock in sync', async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto('./');
    await expect(page.locator('.window')).toHaveCount(0);

    await page.locator('.desk-icon[data-icon="posts"] a').dblclick();
    const files = page.locator('.window.app-files');
    await expect(files).toBeVisible();
    await expect(page).toHaveURL(/\/posts\/$/);
    await expect(page).toHaveTitle('posts — ahrism');

    await files.locator('.files-item[data-path="~/posts/2026"] a').dblclick();
    await expect(page).toHaveURL(/\/posts\/2026\/$/);
    await expect(files.locator('.window-title')).toHaveText('2026');

    // Files 안에서 뒤로 가기 버튼
    await files.locator('[data-files="back"]').click();
    await expect(files.locator('.window-title')).toHaveText('posts');
    await files.locator('[data-files="forward"]').click();
    await expect(files.locator('.window-title')).toHaveText('2026');

    await files.locator('.files-item[data-path$="nn1.md"] a').dblclick();
    const doc = page.locator('.window.app-editor');
    await expect(doc).toBeVisible();
    await expect(page).toHaveURL(/\/posts\/2026\/nn1\/$/);
    await expect(doc.locator('h1').first()).toContainText('인공신경망1');
    expect(await doc.locator('.katex').count()).toBeGreaterThan(0);
    await expect(page.locator('.dock-windows li')).toHaveCount(2);
    await expect(page.locator('#explorer .tree-item.is-active:not([data-link])')).toHaveAttribute('data-path', /nn1\.md$/);
    await expect(page.locator('#explorer .tree-item.is-active')).toHaveCount(2); // 실제 파일 + 분야 폴더 바로가기

    // 이미 열린 파일을 다시 열면 새 창 대신 그 창이 앞으로
    await page.locator('.topbar [data-action="toggle-explorer"]').click();
    await page.locator('#explorer .tree-item[data-path="~/posts/2026"] > .tree-row').click(); // 연도 폴더는 기본으로 접혀 있다
    await page.locator('#explorer .tree-item:not([data-link])[data-path$="nn1.md"] .tree-row').click();
    await expect(page.locator('.window')).toHaveCount(2);

    expect(errors).toEqual([]);
  });

  test('drag, resize, snap, maximize, minimize, close', async ({ page }) => {
    await page.goto('./');
    await page.locator('.desk-icon[data-icon="projects"] a').dblclick();
    const win = page.locator('.window.is-focused');
    await expect(win).toBeVisible();
    await settled(page);

    const box = await win.boundingBox();
    // 크기 조절: 오른쪽 아래 모서리
    await page.mouse.move(box.x + box.width - 3, box.y + box.height - 3);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width - 153, box.y + box.height - 103, { steps: 5 });
    await page.mouse.up();
    const resized = await win.boundingBox();
    expect(Math.round(resized.width)).toBe(Math.round(box.width - 150));
    expect(Math.round(resized.height)).toBe(Math.round(box.height - 100));

    // 끌기
    await page.mouse.move(box.x + 200, box.y + 18);
    await page.mouse.down();
    await page.mouse.move(box.x + 300, box.y + 98, { steps: 5 });
    await page.mouse.up();
    const moved = await win.boundingBox();
    expect(Math.round(moved.x - box.x)).toBe(100);
    expect(Math.round(moved.y - box.y)).toBe(80);

    // 화면 왼쪽 끝으로 끌면 반쪽 스냅
    const desk = await page.locator('#windows').boundingBox();
    await page.mouse.move(moved.x + 200, moved.y + 18);
    await page.mouse.down();
    await page.mouse.move(desk.x + 1, desk.y + 300, { steps: 8 });
    await page.mouse.up();
    await expect(win).toHaveClass(/is-snap-left/);
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(win).toHaveClass(/is-maximized/);
    expect((await win.boundingBox()).width).toBe(390);
    await page.setViewportSize({ width: 1440, height: 900 });
    await expect(win).toHaveClass(/is-snap-left/);

    // 제목줄 더블클릭 = 최대화
    await win.locator('.window-titlebar').dblclick({ position: { x: 300, y: 18 } });
    await expect(win).toHaveClass(/is-maximized/);

    // 최소화 → 독에서 복원
    await win.locator('[data-win="minimize"]').click();
    await expect(page.locator('.window.is-minimized')).toHaveCount(1);
    await settled(page);
    await expect(page).toHaveURL(/\/$/);
    await page.locator('.dock-windows .dock-item').click();
    await expect(page.locator('.window.is-minimized')).toHaveCount(0);
    await expect(page).toHaveURL(/\/projects\/$/);

    await page.locator('.window [data-win="close"]').click();
    await expect(page.locator('.window')).toHaveCount(0);
    await expect(page.locator('.dock-windows li')).toHaveCount(0);
    await expect(page).toHaveTitle('ahrism');
  });

  test('a fast drag moves a desktop icon to another grid cell and it stays there', async ({ page }) => {
    await page.goto('./');
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    const icon = page.locator('.desk-icon[data-icon="cv"]');
    const b = await icon.boundingBox();
    await page.mouse.move(b.x + 40, b.y + 30);
    await page.mouse.down();
    await page.mouse.move(b.x + 440, b.y + 30, { steps: 2 });
    await page.mouse.up();
    const after = await icon.boundingBox();
    expect(after.x - b.x).toBe(400);
    await page.reload();
    expect((await icon.boundingBox()).x - b.x).toBe(400);
  });

  test('deep link opens the window maximized; browser back focuses the previous window', async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto('./posts/2025/simple-alu/');
    const win = page.locator('.window');
    await expect(win).toHaveClass(/is-maximized/);
    await expect(win.locator('h1').first()).toContainText('ALU');
    await expect(page).toHaveTitle(/ALU/);

    await page.locator('.topbar [data-action="toggle-explorer"]').click();
    await page.locator('#explorer .tree-item[data-path="~/projects"] > .tree-row').click();
    await page.locator('#explorer .tree-item:not([data-link])[data-path$="eon-club.md"] .tree-row').click();
    await expect(page).toHaveURL(/\/projects\/eon-club\/$/);
    await page.goBack();
    await expect(page).toHaveURL(/\/posts\/2025\/simple-alu\/$/);
    await expect(page.locator('.window.is-focused .window-title')).toHaveText(/simple-alu/);
    expect(errors).toEqual([]);
  });

  test('the explorer overlays the desktop without moving it when opened or resized', async ({ page }) => {
    await page.goto('./');
    const desktop = page.locator('#desktop');
    const explorer = page.locator('#explorer');
    const toggle = page.locator('.topbar [data-action="toggle-explorer"]');
    const original = await desktop.boundingBox();
    await expect(explorer).toBeHidden();
    await toggle.click();
    await expect(explorer).toBeVisible();
    expect(await desktop.boundingBox()).toEqual(original);
    const panel = await explorer.boundingBox();
    expect(panel.x + panel.width).toBe(original.x + original.width);

    const handle = await explorer.locator('.explorer-resize').boundingBox();
    await page.mouse.move(handle.x + handle.width / 2, handle.y + 50);
    await page.mouse.down();
    await page.mouse.move(handle.x - 50, handle.y + 50, { steps: 5 });
    await page.mouse.up();
    expect((await explorer.boundingBox()).width).toBeGreaterThan(panel.width);
    expect(await desktop.boundingBox()).toEqual(original);
    await toggle.click();
    await expect(explorer).toBeHidden();
    expect(await desktop.boundingBox()).toEqual(original);
  });

  test('every page builds a window without broken images', async ({ page }) => {
    const errors = collectErrors(page);
    for (const url of ['./home/', './posts/2026/nn1/', './posts/2026/nn2/', './posts/2026/nn3/', './cv/', './cv/files/', './twinkle/2026/memorycraft/']) {
      await page.goto(url);
      await expect(page.locator('.window')).toHaveCount(1);
    }
    expect(errors).toEqual([]);
  });
});

test.describe('narrow screen', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test('a recent post shortcut opens with one tap', async ({ page }) => {
    await page.goto('./');
    const shortcut = page.locator('.desk-recent a').first();
    const url = new URL(await shortcut.getAttribute('href'), page.url()).href;
    await shortcut.tap();
    await expect(page).toHaveURL(url);
    await expect(page.locator('.window.is-focused')).toHaveClass(/is-maximized/);
  });

  test('opens a constellation on mobile and follows a connected star', async ({ page }) => {
    await page.goto('./projects/a0912-xr-teleop/');
    const trigger = page.getByRole('button', { name: '별자리에서 보기' });
    const source = page.locator('.window.is-focused');
    const before = await source.boundingBox();
    await trigger.tap();
    const sky = page.locator('.constellation');
    const star = sky.locator('.constellation-star[href="/projects/g1-kick/"]');
    await expect(star).toBeVisible();
    await expect(sky.locator(':scope > :not(.constellation-star)')).toHaveCount(0);
    const position = await star.evaluate((el) => el.style.transform);
    await expect.poll(() => star.evaluate((el) => el.style.transform)).not.toBe(position);
    await expect(source.locator('.window-body')).toBeHidden();
    await expect(source.locator('.window-titlebar')).toBeVisible();
    const collapsed = await source.boundingBox();
    expect(collapsed.height).toBeLessThanOrEqual(42);
    expect(collapsed.width).toBeLessThan(before.width);
    await page.keyboard.press('Escape');
    await expect(sky).toBeHidden();
    await expect(trigger).toBeFocused();
    await expect(source.locator('.window-body')).toBeVisible();
    expect(await source.boundingBox()).toEqual(before);
    await trigger.tap();
    await expect(sky).toBeVisible();
    await page.touchscreen.tap(380, 720);
    await expect(sky).toBeHidden();
    await trigger.tap();
    await expect(star).toBeVisible();
    const { x, y, width, height } = await star.boundingBox();
    await page.touchscreen.tap(x + width / 2, y + height / 2);
    await expect(sky).toBeHidden();
    await expect(page).toHaveURL(/\/projects\/g1-kick\/$/);
  });

  test('one tap opens a full-screen window', async ({ page }) => {
    await page.goto('./');
    await page.locator('.desk-icon[data-icon="twinkle"] a').tap();
    const win = page.locator('.window');
    await expect(win).toBeVisible();
    await expect(win).toHaveClass(/is-maximized/);
    await expect(page.locator('#explorer')).toBeHidden();
  });

  test('wide equations and notebook code scroll inside their own blocks', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    const hasHorizontalScroll = (loc) => loc.evaluate((el) => el.scrollWidth > el.clientWidth + 1);
    const preview = page.locator('.editor-preview');

    await page.goto('./posts/2025/ml-basics-2/');
    await expect(page.locator('.editor-source')).toBeHidden();
    const equations = await preview.locator('.katex-display').all();
    expect(await Promise.all(equations.map(hasHorizontalScroll))).toContain(true);
    expect(await hasHorizontalScroll(preview)).toBe(false);

    await page.goto('./posts/2026/matplotlib1/');
    const code = await page.locator('.nb-code pre').all();
    expect(await Promise.all(code.map(hasHorizontalScroll))).toContain(true);
    expect(await hasHorizontalScroll(page.locator('.nb-scroll'))).toBe(false);

    await page.setViewportSize({ width: 767, height: 640 });
    await page.goto('./cv/');
    await expect(page.locator('.editor-source')).toBeHidden();
    expect(await hasHorizontalScroll(preview)).toBe(false);
  });

  test('the mobile PDF viewer opens and closes its page list', async ({ page }) => {
    await page.goto('./cv/');
    await page.locator('.doc-pdf').tap();
    const viewer = page.locator('.window.app-pdf');
    await expect(viewer.locator('.pv-slot canvas').first()).toBeVisible();
    const toggle = viewer.getByRole('button', { name: '쪽 목록' });
    const thumbnails = viewer.locator('.pv-thumbs');
    await expect(thumbnails).toBeHidden();
    await toggle.tap();
    await expect(thumbnails).toBeVisible();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await toggle.tap();
    await expect(thumbnails).toBeHidden();
  });
});

test.describe('dock with many windows', () => {
  const PATHS = ['~/posts', '~/twinkle', '~/projects', '~/cv', 'app:terminal', 'app:settings', '~/images', '~/files', '~/posts/2026'];
  async function openMany(page) {
    await page.goto('./');
    for (const path of PATHS) {
      await page.evaluate((path) => window.dispatchEvent(new CustomEvent('shell:open', { detail: { path } })), path);
      await expect(page.locator('.dock-windows li')).toHaveCount(PATHS.indexOf(path) + 1);
    }
  }
  const layout = (page) => page.evaluate(() => {
    const d = document.querySelector('.dock'), w = document.querySelector('.dock-windows');
    const g = document.querySelector('.dock-grid').getBoundingClientRect();
    const a = document.querySelector('.dock-apps .dock-item').getBoundingClientRect();
    const f = w.querySelector('.is-focused').getBoundingClientRect(), wr = w.getBoundingClientRect();
    return {
      dockFits: d.scrollWidth <= d.clientWidth && d.scrollHeight <= d.clientHeight,
      pinnedOnScreen: a.left >= 0 && a.top >= 0,
      gridOnScreen: g.right <= innerWidth && g.bottom <= innerHeight,
      focusedVisible: f.left >= wr.left - 1 && f.right <= wr.right + 1 && f.top >= wr.top - 1 && f.bottom <= wr.bottom + 1,
      listScrolls: w.scrollWidth > w.clientWidth || w.scrollHeight > w.clientHeight,
    };
  });
  const ok = { dockFits: true, pinnedOnScreen: true, gridOnScreen: true, focusedVisible: true, listScrolls: true };

  test('phone: the window list scrolls sideways, pinned apps and show-desktop stay put', async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    const page = await ctx.newPage();
    await openMany(page);
    await expect.poll(() => layout(page)).toEqual(ok);
    await page.evaluate(() => document.querySelector('.dock-windows').scrollTo({ left: 0 }));
    await page.locator('.dock-windows .dock-item').first().tap();
    await expect(page.locator('.window.is-focused .window-title')).toHaveText('posts');
    await ctx.close();
  });

  test('short desktop screen: the window list scrolls vertically', async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 560 } });
    const page = await ctx.newPage();
    await openMany(page);
    await expect.poll(() => layout(page)).toEqual(ok);
    await ctx.close();
  });
});

test.describe('site plumbing', () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test('mobile top bar controls have room', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto('./');
    for (const button of await page.locator('.topbar button').all()) {
      const { x, width, height } = await button.boundingBox();
      expect(width).toBeGreaterThanOrEqual(44);
      expect(height).toBeGreaterThanOrEqual(44);
      expect(x + width).toBeLessThanOrEqual(320);
    }
    await expect(page.locator('.topbar-brand svg')).toBeVisible();
    await expect(page.getByRole('link', { name: /^최근 글 / })).toHaveCount(0);
  });

  test('article has its own share preview and pane focus is visible', async ({ page }) => {
    await page.goto('./posts/2026/nn1/');
    await expect(page.locator('meta[property="og:type"]')).toHaveAttribute('content', 'article');
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', /인공신경망1/);
    await expect(page.locator('meta[property="og:description"]')).toHaveAttribute('content', /딥러닝의 기초/);
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /^https:\/\/ahrism10m501\.github\.io\/images\/2026\/nn1\//);
    for (const selector of ['.editor-source', '.editor-preview']) {
      const pane = page.locator(selector);
      await pane.focus();
      await expect(pane).toHaveCSS('outline-style', 'solid');
    }
  });

  test('old URLs redirect to the new ones', async ({ page }) => {
    for (const [from, to] of [
      ['./posts/nn1/', /\/posts\/2026\/nn1\/$/],
      ['./posts/simple_ALU/', /\/posts\/2025\/simple-alu\/$/],
      ['./posts/Gaussian_%20Z-score_Normalization/', /\/posts\/2026\/zscore-normalization\/$/],
      ['./blog/', /\/posts\/$/],
      ['./about/', /\/cv\/$/],
    ]) {
      await page.goto(from);
      await expect(page).toHaveURL(to);
      await expect(page.locator('.window')).toHaveCount(1);
    }
    await page.goto('./twinkle/#2026-04-25-memorycraft');
    await expect(page).toHaveURL(/\/twinkle\/2026\/memorycraft\/$/);
    // 지운 Twinkle 의 예전 주소는 twinkle 폴더에 머문다 (404 아님)
    await page.goto('./twinkle/#2026-04-28-leader');
    await expect(page).toHaveURL(/\/twinkle\/(#.*)?$/);
    await expect(page.locator('.window.app-files .window-title')).toHaveText('twinkle');
  });

  test('folders show their README and emblem; cv.pdf opens and downloads', async ({ page }) => {
    await page.goto('./posts/');
    await expect(page.locator('.files-readme')).toContainText('긴 글');
    await page.goto('./');
    await expect(page.locator('.desk-icon[data-icon="posts"] .folder-cover image')).toHaveCount(1);
    await expect(page.locator('.desk-icon[data-icon="twinkle"] .folder-glyph svg')).toHaveCount(1);

    const pdf = await page.request.get('./cv/cv.pdf');
    expect(pdf.status()).toBe(200);
    expect(pdf.headers()['content-type']).toContain('pdf');

    await page.goto('./cv/');
    await page.locator('.doc-pdf').first().click();
    const viewer = page.locator('.window.app-pdf');
    await expect(viewer.locator('.pv-slot canvas').first()).toBeVisible();
    const [download] = await Promise.all([
      page.waitForEvent('download', { timeout: 5000 }),
      viewer.getByRole('link', { name: '내려받기' }).click(),
    ]);
    expect(download.suggestedFilename()).toBe('cv.pdf');
    expect(await download.failure()).toBeNull();
  });

  test('unknown paths show the 404 window on the desktop', async ({ page }) => {
    const res = await page.goto('./no/such/page/');
    expect(res.status()).toBe(404);
    await expect(page.locator('.not-found-code')).toHaveText('404');
    await expect(page.locator('.dock')).toBeVisible();
  });
});
