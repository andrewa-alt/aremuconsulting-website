const fs = require('node:fs');
const path = require('node:path');

const gateRoot = __dirname;
const pagesPath = process.env.QUALITY_PAGES || path.join(gateRoot, 'config/pages.json');
const baseUrl = (process.env.BASE_URL || 'http://127.0.0.1:4173').replace(/\/$/, '');
const pages = JSON.parse(fs.readFileSync(pagesPath, 'utf8')).pages;

module.exports = {
  ci: {
    collect: {
      url: pages.map(({ path: pagePath }) => `${baseUrl}${pagePath}`),
      numberOfRuns: 3,
      settings: {
        budgetPath: path.join(gateRoot, 'config/budgets.json'),
        chromeFlags: '--headless=new --no-sandbox --disable-dev-shm-usage',
      },
    },
    assert: {
      assertions: {
        'categories:performance': ['error', { minScore: 0.8, aggregationMethod: 'median' }],
        'categories:accessibility': ['error', { minScore: 0.9, aggregationMethod: 'median' }],
        'categories:best-practices': ['error', { minScore: 0.9, aggregationMethod: 'median' }],
        'categories:seo': ['error', { minScore: 0.9, aggregationMethod: 'median' }],
        'performance-budget': ['error', { minScore: 1, aggregationMethod: 'median' }],
      },
    },
    upload: {
      target: 'filesystem',
      outputDir: process.env.LHCI_OUTPUT_DIR || path.join(gateRoot, 'reports/lighthouse'),
      reportFilenamePattern: '%%PATHNAME%%-%%DATETIME%%-report.%%EXTENSION%%',
    },
  },
};
