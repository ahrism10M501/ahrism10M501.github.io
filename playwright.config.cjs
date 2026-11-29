const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './tests/browser',
  use: { baseURL: 'http://127.0.0.1:4329/' },
  webServer: {
    command: 'npm run build && npx astro preview --ignore-lock --host 127.0.0.1 --port 4329',
    url: 'http://127.0.0.1:4329/',
    timeout: 120000,
    reuseExistingServer: !process.env.CI,
  },
});
