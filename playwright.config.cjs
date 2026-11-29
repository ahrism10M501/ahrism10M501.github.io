const { defineConfig } = require('@playwright/test');

// --ignore-lock: Astro 7 은 에이전트가 실행하면 preview 를 백그라운드로 돌려서 Playwright 가 놓친다
const preview = 'npx astro preview --ignore-lock --host 127.0.0.1 --port 4329';

module.exports = defineConfig({
  testDir: './tests/browser',
  use: { baseURL: 'http://127.0.0.1:4329/' },
  webServer: {
    // CI 는 앞 단계에서 이미 빌드했다
    command: process.env.CI ? preview : `npm run build && ${preview}`,
    url: 'http://127.0.0.1:4329/',
    timeout: 120000,
    reuseExistingServer: !process.env.CI,
  },
});
