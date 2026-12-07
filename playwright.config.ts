import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests/specs',
  fullyParallel: false,
  retries: 0,
  use: {
    baseURL: 'http://localhost:3000',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
      testIgnore: ['**/mobile-*.spec.ts', '**/*-producao.spec.ts'],
    },
    {
      name: 'producao',
      use: {
        ...devices['Desktop Chrome'],
        baseURL: 'http://galadur.marciowendell.com.br:3000',
        launchOptions: {
          args: [
            '--host-resolver-rules=MAP galadur.marciowendell.com.br 127.0.0.1',
            '--disable-features=HttpsUpgrades',
          ],
        },
      },
      testMatch: ['**/*-producao.spec.ts'],
    },
    {
      name: 'mobile-chrome',
      use: { ...devices['Pixel 5'] },
      testMatch: ['**/mobile-*.spec.ts'],
    },
  ],
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:3000',
    reuseExistingServer: true,
    timeout: 180_000,
  },
});
