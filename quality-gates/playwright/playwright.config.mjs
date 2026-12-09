import { defineConfig } from '@playwright/test';

const widths = [375, 768, 1280];

export default defineConfig({
  testDir: './tests',
  outputDir: './test-results',
  reporter: [['list'], ['html', { outputFolder: './playwright-report', open: 'never' }]],
  fullyParallel: false,
  retries: 0,
  workers: 1,
  snapshotPathTemplate: '{testDir}/../snapshots/{projectName}/{arg}{ext}',
  expect: {
    toHaveScreenshot: {
      animations: 'disabled',
      caret: 'hide',
      maxDiffPixelRatio: 0.001,
    },
  },
  use: {
    baseURL: process.env.VISUAL_BASE_URL || 'https://aremuconsulting.com',
    browserName: 'chromium',
    colorScheme: 'light',
    locale: 'en-GB',
    timezoneId: 'UTC',
    reducedMotion: 'reduce',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  projects: widths.map((width) => ({
    name: `${width}px`,
    use: { viewport: { width, height: 900 } },
  })),
});
