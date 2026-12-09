#!/usr/bin/env node
import fs from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { chromium } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

import {
  compareAccessibilityResults,
  fingerprintViolations,
} from '../lib/accessibility-baseline.mjs';

function argument(name, fallback) {
  const index = process.argv.indexOf(name);
  return index === -1 ? fallback : process.argv[index + 1];
}

const baseUrl = argument('--base-url', 'http://127.0.0.1:4173').replace(/\/$/, '');
const pagesPath = path.resolve(argument('--pages', 'config/pages.json'));
const baselinePath = path.resolve(argument('--baseline', 'config/accessibility-baseline.json'));
const outputPath = path.resolve(argument('--output', 'reports/accessibility.json'));
const updateBaseline = process.argv.includes('--update-baseline');

const { pages } = JSON.parse(await fs.readFile(pagesPath, 'utf8'));
const browser = await chromium.launch({ headless: true });
const context = await browser.newContext();
const pageResults = [];

try {
  for (const pageConfig of pages) {
    const page = await context.newPage();
    const url = `${baseUrl}${pageConfig.path}`;
    await page.goto(url, { waitUntil: 'networkidle' });
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'])
      .analyze();

    pageResults.push({
      template: pageConfig.template,
      path: pageConfig.path,
      url,
      violations: results.violations,
      passes: results.passes.length,
      incomplete: results.incomplete.length,
    });
    await page.close();
  }
} finally {
  await context.close();
  await browser.close();
}

let baseline = { schemaVersion: 1, generatedAt: null, fingerprints: [] };
try {
  baseline = JSON.parse(await fs.readFile(baselinePath, 'utf8'));
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}

const comparison = compareAccessibilityResults(pageResults, baseline.fingerprints ?? []);
const report = {
  generatedAt: new Date().toISOString(),
  pages: pageResults,
  summary: {
    templates: pageResults.length,
    rules: pageResults.reduce((sum, item) => sum + item.violations.length, 0),
    affectedTargets: comparison.current.length,
    newViolations: comparison.newViolations,
    resolvedViolations: comparison.resolvedViolations,
  },
};

await fs.mkdir(path.dirname(outputPath), { recursive: true });
await fs.writeFile(outputPath, `${JSON.stringify(report, null, 2)}\n`);

if (updateBaseline) {
  await fs.writeFile(baselinePath, `${JSON.stringify({
    schemaVersion: 1,
    generatedAt: report.generatedAt,
    fingerprints: fingerprintViolations(pageResults),
  }, null, 2)}\n`);
}

for (const item of pageResults) {
  const targets = item.violations.reduce((sum, violation) => sum + violation.nodes.length, 0);
  console.log(`${item.template}: ${item.violations.length} rules, ${targets} affected targets`);
}

if (!updateBaseline && comparison.newViolations.length > 0) {
  console.error(`New accessibility violations: ${comparison.newViolations.length}`);
  for (const violation of comparison.newViolations) console.error(`- ${violation}`);
  process.exitCode = 1;
}
