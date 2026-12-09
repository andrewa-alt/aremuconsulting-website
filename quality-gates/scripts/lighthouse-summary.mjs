#!/usr/bin/env node
import fs from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';

const inputDir = path.resolve(process.argv[2] || '.lighthouseci');
const outputPath = path.resolve(process.argv[3] || 'reports/lighthouse-summary.json');
const files = (await fs.readdir(inputDir))
  .filter((name) => name.startsWith('lhr-') && name.endsWith('.json'));

function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

const grouped = new Map();
for (const file of files) {
  const lhr = JSON.parse(await fs.readFile(path.join(inputDir, file), 'utf8'));
  const url = new URL(lhr.finalUrl);
  const key = url.pathname || '/';
  const scores = Object.fromEntries(
    ['performance', 'accessibility', 'best-practices', 'seo'].map((category) => [
      category,
      Math.round((lhr.categories[category]?.score ?? 0) * 100),
    ]),
  );
  const resources = Object.fromEntries(
    (lhr.audits['resource-summary']?.details?.items ?? []).map((item) => [
      item.resourceType,
      { count: item.requestCount, transferSize: item.transferSize },
    ]),
  );
  const entry = grouped.get(key) ?? [];
  entry.push({ file, scores, resources });
  grouped.set(key, entry);
}

const pages = [...grouped.entries()].map(([urlPath, runs]) => ({
  path: urlPath,
  runCount: runs.length,
  medianScores: Object.fromEntries(
    ['performance', 'accessibility', 'best-practices', 'seo'].map((category) => [
      category,
      median(runs.map((run) => run.scores[category])),
    ]),
  ),
  runs,
}));

const report = { generatedAt: new Date().toISOString(), pages };
await fs.mkdir(path.dirname(outputPath), { recursive: true });
await fs.writeFile(outputPath, `${JSON.stringify(report, null, 2)}\n`);

for (const page of pages) {
  const scores = Object.entries(page.medianScores).map(([name, score]) => `${name}=${score}`).join(' ');
  console.log(`${page.path} (${page.runCount} runs): ${scores}`);
}
