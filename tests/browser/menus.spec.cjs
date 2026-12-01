const { test, expect } = require('@playwright/test');

test.use({ viewport: { width: 1440, height: 900 } });

// GoatCounter 는 흉내만 낸다: 스크립트는 막고, 공개 카운터는 고정 숫자
test.beforeEach(async ({ page }) => {
  await page.route(/gc\.zgo\.at/, (r) => r.fulfill({ status: 200, contentType: 'text/javascript', body: 'window.goatcounter=window.goatcounter||{};window.goatcounter.count=function(v){(window.__gc=window.__gc||[]).push(v)};' }));
  await page.route(/goatcounter\.com\/counter\//, (r) => {
    const url = r.request().url();
    const week = url.includes('start=week');
    // 실제 GoatCounter 처럼: 날짜 없는 주소는 오래된 캐시(0)를 준다
    const count = !url.includes('start=') ? '0' : week ? '56' : '1,234';
    r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ count }) });
  });
});

async function fresh(page, url = './') {
  await page.goto(url);
  // 첫 페이지의 시계 메뉴가 fs.json 을 받아 "본 글"을 저장할 때까지 기다린 뒤 지운다.
  // (안 기다리면 느린 CI 에서 지운 뒤에 다시 저장돼서 첫 방문이 아니게 된다)
  await page.waitForFunction(() => localStorage.getItem('ahrism:seen') !== null);
  await page.evaluate(() => { localStorage.clear(); sessionStorage.clear(); });
  await page.goto(url);
}

test('quick settings: theme, accent, wallpaper and text size apply and persist', async ({ page }) => {
  await fresh(page);
  const html = page.locator('html');
  await page.locator('#qs-btn').click();
  const qs = page.locator('#quick-settings');
  await expect(qs).toBeVisible();

  await qs.getByRole('radio', { name: '라이트' }).click();
  await expect(html).toHaveAttribute('data-theme', 'light');
  await qs.getByRole('radio', { name: '초록' }).click();
  await expect(html).toHaveAttribute('data-accent', 'green');
  await qs.getByRole('radio', { name: '단색' }).click();
  await expect(html).toHaveAttribute('data-wallpaper', 'solid');
  await qs.getByRole('radio', { name: '크게', exact: true }).click();
  await expect(html).toHaveAttribute('data-text', 'l');
  await page.keyboard.press('Escape');
  await expect(qs).toBeHidden();

  // 새로 불러와도 그대로 (head 인라인 스크립트가 먼저 적용)
  await page.goto('./posts/2026/nn1/');
  await expect(html).toHaveAttribute('data-theme', 'light');
  await expect(html).toHaveAttribute('data-accent', 'green');
  const size = await page.locator('.editor-preview .prose').evaluate((e) => getComputedStyle(e).fontSize);
  expect(size).toBe('17px');

  // 고대비, 움직임 줄이기 알약
  await page.locator('#qs-btn').click();
  await qs.getByRole('radio', { name: '고대비' }).click();
  await expect(html).toHaveAttribute('data-theme', 'contrast');
  await qs.getByRole('button', { name: '움직임 줄이기' }).click();
  await expect(html).toHaveAttribute('data-motion', 'reduced');
});

test('the clock fits in a narrow top bar and still opens the calendar', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('./');
  const clock = page.locator('#clock');
  await expect(clock).toHaveText(/^\s*\d{2}:\d{2}\s*$/, { useInnerText: true });
  await expect(clock.locator('.clock-date')).toBeHidden();
  const button = page.locator('#clock-btn');
  const bounds = await button.boundingBox();
  const text = await clock.boundingBox();
  expect(text.y).toBeGreaterThanOrEqual(bounds.y);
  expect(text.y + text.height).toBeLessThanOrEqual(bounds.y + bounds.height);
  await button.click();
  await expect(page.locator('#clock-menu')).toBeVisible();
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(clock.locator('.clock-date')).toBeVisible();
});

test('quick settings can resume the stars when the device reduces motion', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./');
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'reduced');
  const canvas = page.locator('#wallpaper');
  const snapshot = () => canvas.evaluate((el) => el.toDataURL());
  const empty = await canvas.evaluate((el) => {
    const blank = document.createElement('canvas');
    blank.width = el.width;
    blank.height = el.height;
    return blank.toDataURL();
  });
  await expect.poll(snapshot).not.toBe(empty);

  await page.locator('#qs-btn').click();
  const motion = page.getByRole('button', { name: '움직임 줄이기' });
  await expect(motion).toHaveAttribute('aria-pressed', 'true');
  await motion.click();
  await expect(motion).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'full');
  await expect.poll(snapshot).not.toBe(empty);
  const frame = await snapshot();
  await expect.poll(snapshot).not.toBe(frame);
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'full');
});

test('clock menu: new posts since the last visit become notifications', async ({ page }) => {
  await fresh(page);
  // 첫 방문: 환영 배너, 알림 없음
  await expect(page.locator('.toast')).toContainText('처음 오셨네요');
  await expect(page.locator('#clock-badge')).toBeHidden();

  // 지난 방문에는 nn1 이 없었다고 치자
  await page.evaluate(() => {
    const seen = JSON.parse(localStorage.getItem('ahrism:seen'));
    localStorage.setItem('ahrism:seen', JSON.stringify(seen.filter((p) => !p.endsWith('nn1.md'))));
  });
  await page.reload();
  await expect(page.locator('button.toast')).toContainText('인공신경망1');
  await expect(page.locator('#clock-badge')).toBeVisible();

  await page.locator('#clock-btn').click();
  const menu = page.locator('#clock-menu');
  await expect(menu.locator('.notes').first()).toContainText('인공신경망1');
  await expect(menu.locator('.menu-stats')).toContainText('1,234명');
  await expect(menu.locator('.menu-stats')).toContainText('56명');

  // 알림을 누르면 열리고 지워진다
  await menu.locator('.notes').first().getByRole('button', { name: /인공신경망1/ }).click();
  await expect(page).toHaveURL(/\/posts\/2026\/nn1\/$/);
  await expect(page.locator('#clock-badge')).toBeHidden();

  // 다음 방문에는 다시 뜨지 않는다
  await page.reload();
  await expect(page.locator('#clock-badge')).toBeHidden();
});

test('calendar marks days with posts and lists them', async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 3, 15, 12));
  await fresh(page);
  await page.locator('#clock-btn').click();
  const menu = page.locator('#clock-menu');
  await menu.getByRole('button', { name: '이전 달' }).click();
  await expect(menu.locator('.cal-title')).toHaveText('2026년 3월');
  await menu.getByRole('button', { name: /3월 24일, 글 1개/ }).click();
  await expect(menu.locator('.cal-day')).toContainText('인공신경망1');
});

test('overview: Ctrl+K spreads windows, search opens files and apps', async ({ page }) => {
  await fresh(page, './posts/2026/nn1/');
  const toggle = page.locator('.topbar [data-action="toggle-explorer"]');
  await toggle.click();
  await page.locator('#explorer .tree-item[data-path="~/projects"] > .tree-row').click();
  await page.locator('#explorer .tree-item:not([data-link])[data-path$="eon-club.md"] .tree-row').click();
  await toggle.click();
  await expect(page.locator('.window')).toHaveCount(2);

  await page.keyboard.press('Control+k');
  await expect(page.locator('.overview')).toBeVisible();
  await expect(page.locator('.window.in-overview')).toHaveCount(2);
  // 펼친 창을 누르면 그 창으로
  await page.locator('.window.in-overview', { hasText: '인공신경망1' }).click();
  await expect(page.locator('.overview')).toBeHidden();
  await expect(page).toHaveURL(/\/posts\/2026\/nn1\/$/);
  await expect(page.locator('.window.in-overview')).toHaveCount(0);

  // 검색: 제목
  await page.locator('[data-action="overview"]').click();
  await page.locator('.ov-input').fill('경사하강');
  await expect(page.locator('.ov-item').first()).toContainText('인공신경망3');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/posts\/2026\/nn3\/$/);

  // 검색: 앱
  await page.keyboard.press('Control+k');
  await page.locator('.ov-input').fill('터미널');
  await page.keyboard.press('Enter');
  await expect(page.locator('.window.app-terminal')).toBeVisible();
});

test('settings app: sections, skip-my-visits and shortcuts', async ({ page }) => {
  await fresh(page);
  await page.locator('.dock-item[data-app="settings"]').click();
  const win = page.locator('.window.app-settings');
  await expect(win.locator('.set-h')).toHaveText('모양');
  await win.getByRole('radio', { name: '보라' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-accent', 'violet');

  await win.getByRole('button', { name: '통계·개인정보' }).click();
  await expect(win).toContainText('1,234명');
  await win.getByRole('switch').check();
  expect(await page.evaluate(() => localStorage.getItem('skipgc'))).toBe('t');

  await win.getByRole('button', { name: '키보드' }).click();
  await expect(win).toContainText('Ctrl + K');
});

test('lock, restart and logout', async ({ page }) => {
  await fresh(page);
  await page.locator('#qs-btn').click();
  await page.getByRole('button', { name: '잠금' }).click();
  const lock = page.locator('.lock');
  await expect(lock).toBeVisible();
  await page.waitForTimeout(300);
  await page.keyboard.press('Enter');
  await expect(lock).toHaveCount(0);

  await page.locator('#qs-btn').click();
  await page.locator('#quick-settings').getByRole('radio', { name: '라이트' }).click();
  await page.getByRole('button', { name: '다시 시작' }).click();
  await expect(page.locator('html')).toHaveClass(/booting/);
  await expect(page.locator('html')).not.toHaveClass(/booting/, { timeout: 5000 });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light'); // 설정은 남는다

  // 로그아웃은 두 번 눌러야 한다
  await page.locator('#qs-btn').click();
  const out = page.getByRole('button', { name: '로그아웃' });
  await out.click();
  await expect(out).toHaveClass(/is-armed/);
  await out.click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark', { timeout: 5000 });
});

test('each opened window is counted and shows its visitors', async ({ page }) => {
  await fresh(page);
  await page.locator('.desk-icon[data-icon="posts"] a').dblclick();
  await page.locator('.window .files-item[data-path="~/posts/2026"] a').dblclick();
  await page.locator('.window .files-item[data-path$="nn1.md"] a').dblclick();
  await expect(page.locator('.editor-views')).toHaveText('방문자 1,234명');
  const counted = await page.evaluate(() => (window.__gc || []).map((v) => v.path));
  expect(counted).toEqual(['/posts/', '/posts/2026/', '/posts/2026/nn1/']);
});
