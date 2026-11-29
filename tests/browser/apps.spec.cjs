const { test, expect } = require('@playwright/test');

test.use({ viewport: { width: 1440, height: 900 } });

function collectErrors(page) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('response', (r) => r.status() >= 400 && r.url().startsWith('http://127.0.0.1') && errors.push(`${r.status()} ${r.url()}`));
  return errors;
}

test('Editor opens in Split, switches modes, and falls back to Preview when narrow', async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto('./posts/2026/nn3/');
  const ed = page.locator('.editor');
  await expect(ed).toHaveAttribute('data-mode', 'split');
  await expect(page.locator('.editor-source')).toBeVisible();
  await expect(page.locator('.editor-preview')).toBeVisible();
  // 원문은 front matter 를 포함한 파일 그대로, 줄마다 한 줄씩
  await expect(page.locator('.editor-source .line').first()).toHaveText('---');
  const lineBox = await page.locator('.editor-source .line').nth(1).boundingBox();
  expect(lineBox.height).toBeLessThan(30);

  await page.getByRole('radio', { name: /Source/ }).click();
  await expect(page.locator('.editor-preview')).toBeHidden();
  await page.getByRole('radio', { name: /Preview/ }).click();
  await expect(page.locator('.editor-source')).toBeHidden();
  await page.getByRole('radio', { name: /Split/ }).click();

  // 창을 좁히면 Split 이라도 미리보기만
  await page.locator('.window [data-win="maximize"]').click(); // 최대화 해제
  const win = page.locator('.window');
  await page.waitForFunction(() => document.getAnimations().length === 0);
  const b = await win.boundingBox();
  await page.mouse.move(b.x + b.width - 3, b.y + b.height - 3);
  await page.mouse.down();
  await page.mouse.move(b.x + 600, b.y + b.height - 3, { steps: 5 });
  await page.mouse.up();
  await expect(ed).toHaveClass(/is-narrow/);
  await expect(page.locator('.editor-source')).toBeHidden();
  await expect(page.locator('.editor-status-mode')).toContainText('미리보기만');
  expect(errors).toEqual([]);
});

test('Notebook renders cells with highlighted code and saved outputs', async ({ page }) => {
  await page.goto('./posts/2026/zscore-normalization/');
  await expect(page.locator('.notebook')).toBeVisible();
  await expect(page.locator('.nb-doc h1')).toContainText('Z-score');
  expect(await page.locator('.nb-code').count()).toBeGreaterThan(0);
  expect(await page.locator('.nb-prompt', { hasText: 'In [' }).count()).toBeGreaterThan(0);
});

test('clicking an image in a post opens the image viewer, arrows step through the folder', async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto('./posts/2026/nn1/');
  await page.locator('.editor-preview img[src^="/images/"]').first().click();
  const viewer = page.locator('.window.app-image');
  await expect(viewer).toBeVisible();
  await expect(viewer.locator('.editor-status')).toContainText('×');
  const first = await viewer.locator('.window-title').textContent();
  await page.keyboard.press('ArrowRight');
  await expect(viewer.locator('.window-title')).not.toHaveText(first);
  // 첨부 창은 주소를 바꾸지 않는다
  await expect(page).toHaveURL(/\/posts\/2026\/nn1\/$/);
  expect(errors).toEqual([]);
});

test('code attachments open in the text viewer with highlighting', async ({ page }) => {
  await page.goto('./');
  await page.locator('.topbar [data-action="toggle-explorer"]').click();
  await page.locator('#explorer .tree-item[data-path="~/files"] > .tree-row').click();
  await page.locator('#explorer .tree-item[data-path="~/files/2026-nn3"] > .tree-row').click();
  await page.locator('#explorer .tree-item:not([data-link])[data-path$="make_graph.py"] .tree-row').click();
  await page.locator('.topbar [data-action="toggle-explorer"]').click();
  const tv = page.locator('.window.app-text');
  await expect(tv.locator('.tv-code .hljs-keyword').first()).toBeVisible();
  await expect(tv.locator('.editor-status')).toContainText('Python');
  const [download] = await Promise.all([
    page.waitForEvent('download', { timeout: 5000 }),
    tv.getByRole('link', { name: '내려받기' }).click(),
  ]);
  expect(download.suggestedFilename()).toBe('make_graph.py');
  expect(await download.failure()).toBeNull();
});

test.describe('terminal', () => {
  async function openTerm(page) {
    await page.goto('./');
    await page.evaluate(() => localStorage.clear());
    await page.locator('.dock-item[data-app="terminal"]').click();
    await expect(page.locator('.term-input')).toBeFocused();
  }
  async function run(page, cmd) {
    const before = await page.locator('.term-line').count();
    await page.locator('.term-input').fill(cmd);
    await page.keyboard.press('Enter');
    await expect(page.locator('.term-input-line')).toBeVisible();
    return page.locator('.term-line').nth(before); // 이 명령의 프롬프트 줄
  }
  const output = (page) => page.locator('.term-out').innerText();

  test('finds the black hole through fastfetch and controls playback', async ({ page }) => {
    const errors = collectErrors(page);
    await openTerm(page);
    await run(page, 'help');
    expect(await output(page)).not.toContain('blackhole');
    await run(page, 'fastfetch');
    await page.getByRole('link', { name: '관측 로그에 미확인 신호 1건' }).click();
    const folder = page.locator('.window.app-files');
    await expect(folder.locator('.window-title')).toHaveText('twinkle');
    await expect(page.locator('.window.app-text')).toHaveCount(0);
    await folder.getByRole('link', { name: 'observation.log' }).dblclick();
    const log = page.locator('.window.app-text');
    await expect(log).toContainText('재현 명령  blackhole');
    await log.locator('[data-win="close"]').click();
    await run(page, 'cat ~/twinkle/observation.log');
    expect(await output(page)).toContain('재현 명령  blackhole');
    await run(page, 'blackhole --help');
    expect(await output(page)).toContain('--time 초');

    await page.clock.install();
    const canvas = page.locator('#wallpaper[data-black-hole]');
    await run(page, 'blackhole --time 0');
    expect(await output(page)).toContain('1~120초');
    await expect(canvas).toHaveCount(0);

    await run(page, 'blackhole --binary --reverse --time 2');
    await expect(canvas).toHaveCount(1);
    await page.clock.fastForward(10_000);
    await page.clock.fastForward(2_000);
    await expect(canvas).toHaveCount(1);
    await page.clock.fastForward(2_000);
    await expect(canvas).toHaveCount(0);

    await run(page, 'blackhole');
    await expect(canvas).toHaveCount(1);
    await run(page, 'blackhole --stop');
    await expect(canvas).toHaveCount(0);
    expect(errors).toEqual([]);
  });

  test('ls, cd, pwd and errors', async ({ page }) => {
    await openTerm(page);
    await run(page, 'ls');
    await expect(page.locator('.term-cols').last()).toContainText('posts');
    await run(page, 'cd posts/2026');
    await expect(page.locator('.term-prompt')).toContainText('~/posts/2026');
    await run(page, 'pwd');
    expect(await output(page)).toContain('\n~/posts/2026');
    await run(page, 'ls -l');
    expect(await output(page)).toMatch(/-rw-r--r-- ahrism +\d+ 2026-03-24 2026-03-24-nn1\.md {2}# 인공신경망1/);
    await run(page, 'cd nowhere');
    expect(await output(page)).toContain('cd: nowhere: 그런 파일이나 폴더가 없습니다');
    await run(page, 'rm -rf ~');
    expect(await output(page)).toContain('rm: 읽기 전용 파일 시스템입니다');
  });

  test('grep with pipes, globs and options', async ({ page }) => {
    await openTerm(page);
    await run(page, 'grep -rl 경사하강법 ~/posts');
    let out = await output(page);
    expect(out).toContain('posts/2026/2026-03-22-nn3.md');
    await run(page, 'grep -c XOR ~/posts/2026/*nn2.md');
    out = await output(page);
    expect(out.trim().split("\n").pop()).toMatch(/^\d+$/);
    await run(page, 'cat ~/posts/2026/*nn1.md | grep -n 내적 | head -2 | wc -l');
    out = await output(page);
    expect(out.trim().split('\n').pop().trim()).toBe('2');
    await run(page, "find ~ -name '*.py' -type f | wc -l");
    expect((await output(page)).trim().split('\n').pop().trim()).toBe('5');
  });

  test('Tab completes paths, history recalls commands, open launches a window', async ({ page }) => {
    await openTerm(page);
    await page.locator('.term-input').fill('cd po');
    await page.keyboard.press('Tab');
    await expect(page.locator('.term-input')).toHaveValue('cd posts/');
    await page.keyboard.press('Enter');
    await run(page, 'echo hello');
    await page.keyboard.press('ArrowUp');
    await expect(page.locator('.term-input')).toHaveValue('echo hello');
    await page.locator('.term-input').fill('');
    await run(page, 'open 2026/*nn1.md');
    await expect(page.locator('.window.app-editor')).toBeVisible();
    await expect(page).toHaveURL(/\/posts\/2026\/nn1\/$/);
  });

  test('help, man and exit', async ({ page }) => {
    await openTerm(page);
    await run(page, 'help');
    expect(await output(page)).toContain('grep');
    await run(page, 'grep --help');
    expect(await output(page)).toContain('-A N / -B N / -C N');
    await run(page, 'exit');
    await expect(page.locator('.window.app-terminal')).toHaveCount(0);
  });
});
